import httpx
import asyncio
import subprocess
import tempfile
import os
import re
import ast
from typing import Dict, Optional, List, Tuple

# Use Piston API with different endpoint
PISTON_API_URL = "https://emkc.org/api/v2/piston/execute"

# Language mapping for Piston API
LANGUAGE_MAP = {
    "python": {"language": "python", "version": "3.10.0"},
    "javascript": {"language": "javascript", "version": "18.15.0"},
    "java": {"language": "java", "version": "15.0.2"},
    "cpp": {"language": "c++", "version": "10.2.0"},
    "c": {"language": "c", "version": "10.2.0"},
    "go": {"language": "go", "version": "1.18.1"},
    "rust": {"language": "rust", "version": "1.68.0"},
    "typescript": {"language": "typescript", "version": "5.0.3"},
}


async def execute_code_local(code: str, language: str, stdin: str = "") -> Optional[Dict]:
    """Execute code locally (fallback for Python)"""
    if language != "python":
        return {
            "success": False,
            "error": f"Local execution only supported for Python, got {language}"
        }
    
    try:
        # Create temporary file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.py', delete=False) as f:
            f.write(code)
            temp_file = f.name
        
        try:
            # Execute the code
            process = subprocess.run(
                ['python', temp_file],
                input=stdin,
                capture_output=True,
                text=True,
                timeout=5
            )
            
            output = process.stdout
            error = process.stderr
            is_success = (process.returncode == 0)
            
            combined_output = (output + ("\n" + error if error else "")).strip()
            
            # If EOFError occurred due to input() expecting stdin
            if "EOFError" in error and "input(" in code and not stdin.strip():
                error += "\n\n💡 Tip: Your Python code uses input(), but the Input field was empty. Please provide input values in the 'Input (Optional)' box."
                combined_output = (output + "\n" + error).strip()
            
            return {
                "success": is_success,
                "output": combined_output,
                "stdout": output,
                "stderr": error,
                "error": error if not is_success else None,
                "exit_code": process.returncode
            }
        finally:
            # Clean up temp file
            if os.path.exists(temp_file):
                os.unlink(temp_file)
                
    except subprocess.TimeoutExpired:
        return {
            "success": False,
            "error": "Execution timeout - code took too long to run"
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Local execution failed: {str(e)}"
        }


async def execute_code(code: str, language: str, stdin: str = "") -> Optional[Dict]:
    """Execute code using Piston API with local fallback"""
    # Try Piston API first
    if language not in LANGUAGE_MAP:
        return {
            "success": False,
            "error": f"Language '{language}' is not supported for execution"
        }
    
    lang_config = LANGUAGE_MAP[language]
    
    payload = {
        "language": lang_config["language"],
        "version": lang_config["version"],
        "files": [
            {
                "name": f"main.{get_file_extension(language)}",
                "content": code
            }
        ],
        "stdin": stdin,
        "compile_timeout": 10000,
        "run_timeout": 5000
    }
    
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(PISTON_API_URL, json=payload)
            
            if response.status_code == 200:
                data = response.json()
                
                # Extract output and errors
                run_output = data.get("run", {})
                stdout = run_output.get("stdout", "")
                stderr = run_output.get("stderr", "")
                compile_output = data.get("compile", {})
                compile_stderr = compile_output.get("stderr", "")
                compile_stdout = compile_output.get("stdout", "")
                
                # Combine all output
                output = ""
                if compile_stdout:
                    output += compile_stdout + "\n"
                if compile_stderr:
                    output += compile_stderr + "\n"
                if stdout:
                    output += stdout
                if stderr:
                    output += stderr
                
                exit_code = run_output.get("code", 0)
                is_success = (exit_code == 0)
                
                # Check for execution errors
                if not is_success and not output:
                    output = f"Execution failed with exit code {exit_code}"
                
                # If EOFError occurred due to input() expecting stdin
                if "EOFError" in output and "input(" in code and not stdin.strip():
                    output += "\n\n💡 Tip: Your code uses input(), but the Input field was empty. Please provide input values in the 'Input (Optional)' box."
                
                return {
                    "success": is_success,
                    "output": output.strip(),
                    "stdout": stdout,
                    "stderr": stderr,
                    "compile_stderr": compile_stderr,
                    "error": stderr if not is_success else None,
                    "exit_code": exit_code
                }
            else:
                # Fall back to local execution for Python
                if language == "python":
                    print(f"Piston API failed with status {response.status_code}, trying local execution")
                    return await execute_code_local(code, language, stdin)
                else:
                    return {
                        "success": False,
                        "error": f"Execution API returned status {response.status_code}: {response.text}"
                    }
    except Exception as e:
        # Fall back to local execution for Python
        if language == "python":
            print(f"Piston API error: {e}, trying local execution")
            return await execute_code_local(code, language, stdin)
        else:
            return {
                "success": False,
                "error": f"Execution failed: {str(e)}"
            }


def get_file_extension(language: str) -> str:
    """Get file extension for a language"""
    extensions = {
        "python": "py",
        "javascript": "js",
        "java": "java",
        "cpp": "cpp",
        "c": "c",
        "go": "go",
        "rust": "rs",
        "typescript": "ts"
    }
    return extensions.get(language, "txt")


def get_supported_languages() -> List[str]:
    """Get list of supported languages for execution"""
    return list(LANGUAGE_MAP.keys())


def detect_function_signature(code: str) -> Optional[Tuple[str, List[str]]]:
    """
    Detect function signature in Python code.
    Returns (function_name, parameter_list) if found, None otherwise.
    """
    try:
        tree = ast.parse(code)
        for node in ast.walk(tree):
            if isinstance(node, ast.FunctionDef):
                params = [arg.arg for arg in node.args.args]
                return (node.name, params)
    except:
        pass
    return None


def wrap_code_with_function_call(code: str, function_name: str, params: List[str], param_values: Dict[str, str]) -> str:
    """
    Wrap user code with a function call using named parameters.
    """
    # Build function call with named parameters
    param_args = ", ".join([f"{p}={repr(param_values.get(p, ''))}" for p in params])
    
    wrapper = f"""{code}

# Call the function with test parameters
result = {function_name}({param_args})
print(result)
"""
    return wrapper


async def run_test_cases(code: str, language: str, test_cases: List[dict]) -> List[dict]:
    """
    Run code against multiple test cases and return results
    
    Args:
        code: The code to execute
        language: The programming language
        test_cases: List of test cases. Can have:
                   - 'input' and 'expected_output' keys (stdin-based)
                   - 'params' (dict of named parameters) and 'expected_output' keys (function-based)
    
    Returns:
        List of test case results with passed/failed status
    """
    results = []
    
    # Detect if code uses function-based approach
    function_sig = None
    if language == "python":
        function_sig = detect_function_signature(code)
    
    for i, test_case in enumerate(test_cases):
        # Check if test case uses named parameters (function-based)
        if function_sig and "params" in test_case:
            # Function-based execution with named parameters
            func_name, params = function_sig
            param_values = test_case.get("params", {})
            expected_output = test_case.get("expected_output", "").strip()
            
            # Wrap code with function call
            wrapped_code = wrap_code_with_function_call(code, func_name, params, param_values)
            execution_result = await execute_code(wrapped_code, language, "")
            
            if execution_result and execution_result.get("success"):
                actual_output = execution_result.get("output", "").strip()
                passed = actual_output == expected_output
                
                results.append({
                    "test_case": i + 1,
                    "input": str(param_values),
                    "expected_output": expected_output,
                    "actual_output": actual_output,
                    "passed": passed,
                    "error": None
                })
            else:
                results.append({
                    "test_case": i + 1,
                    "input": str(param_values),
                    "expected_output": expected_output,
                    "actual_output": None,
                    "passed": False,
                    "error": execution_result.get("error", "Execution failed") if execution_result else "Execution failed"
                })
        else:
            # Stdin-based execution (original approach)
            input_data = test_case.get("input", "")
            expected_output = test_case.get("expected_output", "").strip()
            
            # Execute the code with the test case input
            execution_result = await execute_code(code, language, input_data)
            
            if execution_result and execution_result.get("success"):
                actual_output = execution_result.get("output", "").strip()
                # Compare actual output with expected output
                passed = actual_output == expected_output
                
                results.append({
                    "test_case": i + 1,
                    "input": input_data,
                    "expected_output": expected_output,
                    "actual_output": actual_output,
                    "passed": passed,
                    "error": None
                })
            else:
                # Execution failed
                results.append({
                    "test_case": i + 1,
                    "input": input_data,
                    "expected_output": expected_output,
                    "actual_output": None,
                    "passed": False,
                    "error": execution_result.get("error", "Execution failed") if execution_result else "Execution failed"
                })
    
    return results
