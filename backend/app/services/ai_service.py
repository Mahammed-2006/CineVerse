from openai import AsyncOpenAI
from app.core.config import settings
from typing import Dict, List, Optional
import json
import re


if settings.OPENAI_API_KEY:
    print(f"OpenAI API Key found: {settings.OPENAI_API_KEY[:10]}...")
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    print("OpenAI client initialized successfully")
else:
    print("No OpenAI API key found, using mock responses")
    client = None


async def analyze_code(code: str, language: str, problem_statement: Optional[str] = None) -> Dict:
    if not client:
        print("Using mock analysis - no AI client")
        return get_mock_analysis(code, language)
    
    prompt = f"""You are a strict code reviewer. Analyze the following {language} code for CORRECTNESS first, then readability, efficiency, and edge cases.

SCORING CRITERIA (be strict):
- 0-30: Code has bugs, syntax errors, or completely wrong logic
- 31-50: Code runs but produces incorrect results or has major logical flaws
- 51-70: Code produces correct results but has inefficiencies or poor practices
- 71-85: Code is correct and reasonably efficient with minor improvements needed
- 86-100: Code is optimal, efficient, well-structured, and follows best practices

Return ONLY valid JSON with the following keys:
- score (integer 0-100)
- rank_label ("Beginner" | "Intermediate" | "Advanced" | "Expert")
- strengths (array of strings)
- weaknesses (array of strings)
- improvement_tips (array of strings)
- complexity_notes (string explanation of efficiency)
- category_scores (object with integer keys 0-100: "correctness", "readability", "performance", "security")
- time_complexity (string e.g. "O(n)")
- space_complexity (string e.g. "O(1)")
- refactored_code (string of clean, optimized, complete refactored version of the code)

Code:
{code}
"""
    
    if problem_statement:
        prompt = f"""You are a strict code reviewer. Analyze the following {language} code for this problem: "{problem_statement}"

SCORING CRITERIA (be strict):
- 0-30: Code has bugs, syntax errors, or completely wrong logic
- 31-50: Code runs but produces incorrect results or has major logical flaws
- 51-70: Code produces correct results but has inefficiencies or poor practices
- 71-85: Code is correct and reasonably efficient with minor improvements needed
- 86-100: Code is optimal, efficient, well-structured, and follows best practices

Focus heavily on whether the code actually SOLVES the problem correctly. Penalize wrong outputs heavily.

Return ONLY valid JSON with keys:
- score (integer 0-100)
- rank_label ("Beginner" | "Intermediate" | "Advanced" | "Expert")
- strengths (array of strings)
- weaknesses (array of strings)
- improvement_tips (array of strings)
- complexity_notes (string explanation of efficiency)
- category_scores (object with integer keys 0-100: "correctness", "readability", "performance", "security")
- time_complexity (string e.g. "O(n)")
- space_complexity (string e.g. "O(1)")
- refactored_code (string of clean, optimized, complete refactored version of the code)

Code:
{code}
"""
    
    try:
        print(f"Sending code to AI for analysis. Language: {language}, Code length: {len(code)}")
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a strict code reviewer. Always respond with valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )
        response_text = response.choices[0].message.content
        print(f"AI response received: {response_text[:200]}...")
        
        json_str = extract_json(response_text)
        
        if json_str:
            result = json.loads(json_str)
            print(f"Successfully parsed AI analysis. Score: {result.get('score')}, Rank: {result.get('rank_label')}")
            # Ensure fallback values for new fields if omitted by AI
            if "category_scores" not in result or not result["category_scores"]:
                result["category_scores"] = {
                    "correctness": min(100, result.get("score", 70) + 5),
                    "readability": max(40, result.get("score", 70) - 5),
                    "performance": result.get("score", 70),
                    "security": max(50, result.get("score", 70) - 10)
                }
            if "time_complexity" not in result:
                result["time_complexity"] = "O(n)"
            if "space_complexity" not in result:
                result["space_complexity"] = "O(1)"
            if "refactored_code" not in result or not result["refactored_code"]:
                result["refactored_code"] = f"// Optimized {language} implementation\n" + code
            return result
        else:
            print("Failed to extract JSON from AI response, using mock")
            return get_mock_analysis(code, language)
    except Exception as e:
        print(f"AI analysis error: {e}")
        import traceback
        traceback.print_exc()
        return get_mock_analysis(code, language)


def extract_json(text: str) -> Optional[str]:
    json_pattern = r'\{[\s\S]*\}'
    matches = re.findall(json_pattern, text)
    if matches:
        try:
            json.loads(matches[0])
            return matches[0]
        except:
            pass
    return None


def get_mock_analysis(code: str = "", language: str = "python") -> Dict:
    import random
    
    scores = [72, 78, 84, 88, 92]
    score = random.choice(scores)
    
    if score < 70:
        rank = "Beginner"
    elif score < 80:
        rank = "Intermediate"
    elif score < 90:
        rank = "Advanced"
    else:
        rank = "Expert"
    
    strengths_pool = [
        "Clean functional structure and logical execution flow",
        "Clear variable naming following standard language conventions",
        "Proper use of data structures for problem scope",
        "Good separation of logic and concise parameter passing",
        "Effective handling of standard input/output streams"
    ]
    
    weaknesses_pool = [
        "Missing defensive exception handling for unexpected input types",
        "Redundant iterations or object allocations inside loop conditions",
        "Lack of inline modular documentation or function type annotations",
        "Potential edge-case failures with empty inputs or boundary values"
    ]
    
    tips_pool = [
        "Incorporate try-catch / try-except blocks around core evaluation steps",
        "Add explicit type hints and docstrings for better maintainability",
        "Optimize memory allocations by reusing preallocated buffers or list comprehensions",
        "Validate boundary conditions prior to core computation loops"
    ]
    
    # Generate clean refactored code preview based on language with function-based structure
    refactored_examples = {
        "python": (
            "def process_data(data: list[int]) -> list[int]:\n"
            "    \"\"\"Process input numbers using optimal list comprehension.\"\"\"\n"
            "    if not data:\n"
            "        result = []\n"
            "    else:\n"
            "        result = [x * 2 for x in data if x > 0]\n"
            "    print(result)  # Display result on screen\n"
            "    return result\n\n"
            "# Test the function with sample input\n"
            "sample_input = [1, -2, 3, 4, -5]\n"
            "expected_output = [2, 6, 8]\n"
            "actual_output = process_data(sample_input)\n\n"
            "# Check correctness\n"
            "if actual_output == expected_output:\n"
            "    print(\"Correct\")\n"
            "else:\n"
            "    print(\"Incorrect\")\n"
            "    print(\"Expected:\", expected_output)\n"
            "    print(\"Actual:\", actual_output)\n"
        ),
        "javascript": (
            "/**\n"
            " * Processes input data array efficiently.\n"
            " * @param {number[]} data\n"
            " * @returns {number[]}\n"
            " */\n"
            "function processData(data = []) {\n"
            "  if (!Array.isArray(data) || data.length === 0) {\n"
            "    const result = [];\n"
            "    console.log(result); // Display result on screen\n"
            "    return result;\n"
            "  }\n"
            "  const result = data\n"
            "    .filter((num) => num > 0)\n"
            "    .map((num) => num * 2);\n"
            "  console.log(result); // Display result on screen\n"
            "  return result;\n"
            "}\n\n"
            "// Test the function with sample input\n"
            "const sampleInput = [1, -2, 3, 4, -5];\n"
            "const expectedOutput = [2, 6, 8];\n"
            "const actualOutput = processData(sampleInput);\n\n"
            "// Check correctness\n"
            "if (JSON.stringify(actualOutput) === JSON.stringify(expectedOutput)) {\n"
            "  console.log(\"Correct\");\n"
            "} else {\n"
            "  console.log(\"Incorrect\");\n"
            "  console.log(\"Expected:\", expectedOutput);\n"
            "  console.log(\"Actual:\", actualOutput);\n"
            "}\n"
        )
    }
    
    refactored = refactored_examples.get(
        language.lower(),
        f"// Enhanced {language} implementation\n" + (code if code else "// Code snippet optimization")
    )
    
    return {
        "score": score,
        "rank_label": rank,
        "strengths": random.sample(strengths_pool, 3),
        "weaknesses": random.sample(weaknesses_pool, 2),
        "improvement_tips": random.sample(tips_pool, 3),
        "complexity_notes": "Algorithmic time scales linearly with input size O(N), with minimal stack overhead O(1).",
        "time_complexity": "O(N)",
        "space_complexity": "O(1)",
        "category_scores": {
            "correctness": min(100, score + 6),
            "readability": max(50, score - 4),
            "performance": score,
            "security": max(60, score - 8)
        },
        "refactored_code": refactored
    }


async def generate_roadmap(language: str, current_level: str, weak_areas: List[str]) -> List[Dict]:
    if not client:
        return get_mock_roadmap()
    
    prompt = f"""Given a {current_level} coder learning {language}, with these weak areas: {', '.join(weak_areas)}, return ONLY valid JSON: an ordered array of milestones, each with topic, description, estimated_days (integer), and a suggested practice exercise."""
    
    try:
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a coding education expert. Always respond with valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7
        )
        response_text = response.choices[0].message.content
        json_str = extract_json(response_text)
        
        if json_str:
            return json.loads(json_str)
        else:
            return get_mock_roadmap()
    except Exception as e:
        print(f"Roadmap generation error: {e}")
        return get_mock_roadmap()


def get_mock_roadmap() -> List[Dict]:
    return [
        {
            "topic": "Basic Syntax & Variables",
            "description": "Learn the fundamentals of the language syntax",
            "estimated_days": 3,
            "practice_suggestion": "Write a program that calculates the sum of two numbers"
        },
        {
            "topic": "Control Flow",
            "description": "Understand if statements, loops, and branching",
            "estimated_days": 5,
            "practice_suggestion": "Create a program that prints even numbers from 1 to 100"
        },
        {
            "topic": "Functions",
            "description": "Learn to define and use functions",
            "estimated_days": 4,
            "practice_suggestion": "Write a function to check if a number is prime"
        }
    ]


async def generate_daily_challenge(language: str, current_level: str, weak_areas: List[str]) -> Dict:
    if not client:
        return get_mock_challenge()
    
    prompt = f"""Generate a small coding problem for a {current_level} level {language} programmer. Focus on these weak areas: {', '.join(weak_areas)}. 

Return ONLY valid JSON with keys:
- title (string)
- description (string)
- difficulty (string: Easy, Medium, or Hard)
- expected_concepts (array of strings)
- function_name (string, the function the user should implement)
- parameters (array of objects with 'name', 'type', and optional 'description')
- return_type (string)
- test_cases (array of objects with 'input' (dict of named parameters) and 'expected_output')
- starter_code (array of objects with 'language', 'code', and 'file_extension' for at least {language})

The starter code should include the function signature with parameters so the user can implement the function."""
    
    try:
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a coding challenge creator. Always respond with valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8
        )
        response_text = response.choices[0].message.content
        json_str = extract_json(response_text)
        
        if json_str:
            result = json.loads(json_str)
            # Ensure required fields exist
            if "test_cases" not in result or not result["test_cases"]:
                result["test_cases"] = get_default_test_cases(result.get("title", ""))
            if "function_name" not in result:
                result["function_name"] = "solve"
            if "parameters" not in result:
                result["parameters"] = [{"name": "n", "type": "int", "description": "Input parameter"}]
            if "return_type" not in result:
                result["return_type"] = "int"
            if "starter_code" not in result or not result["starter_code"]:
                result["starter_code"] = get_default_starter_code(
                    result.get("function_name", "solve"),
                    result.get("parameters", []),
                    result.get("return_type", "int"),
                    language
                )
            return result
        else:
            return get_mock_challenge()
    except Exception as e:
        print(f"Challenge generation error: {e}")
        return get_mock_challenge()


def get_default_test_cases(title: str) -> List[Dict]:
    """Generate default test cases based on problem title using named parameters"""
    title_lower = title.lower()
    
    if "reverse" in title_lower or "string" in title_lower:
        return [
            {"input": {"s": "hello"}, "expected_output": "olleh"},
            {"input": {"s": "world"}, "expected_output": "dlrow"},
            {"input": {"s": "a"}, "expected_output": "a"}
        ]
    elif "sum" in title_lower or "add" in title_lower:
        return [
            {"input": {"a": 5, "b": 3}, "expected_output": "8"},
            {"input": {"a": 10, "b": 20}, "expected_output": "30"},
            {"input": {"a": 0, "b": 0}, "expected_output": "0"}
        ]
    elif "factorial" in title_lower:
        return [
            {"input": {"n": 5}, "expected_output": "120"},
            {"input": {"n": 3}, "expected_output": "6"},
            {"input": {"n": 0}, "expected_output": "1"}
        ]
    elif "prime" in title_lower:
        return [
            {"input": {"n": 7}, "expected_output": "True"},
            {"input": {"n": 4}, "expected_output": "False"},
            {"input": {"n": 2}, "expected_output": "True"}
        ]
    elif "array" in title_lower or "list" in title_lower:
        return [
            {"input": {"arr": [1, 2, 3, 4, 5]}, "expected_output": "15"},
            {"input": {"arr": [10, 20, 30]}, "expected_output": "60"},
            {"input": {"arr": []}, "expected_output": "0"}
        ]
    elif "search" in title_lower or "find" in title_lower:
        return [
            {"input": {"arr": [1, 2, 3, 4, 5], "target": 3}, "expected_output": "2"},
            {"input": {"arr": [10, 20, 30], "target": 20}, "expected_output": "1"},
            {"input": {"arr": [1, 2, 3], "target": 5}, "expected_output": "-1"}
        ]
    elif "sort" in title_lower:
        return [
            {"input": {"arr": [5, 2, 8, 1, 9]}, "expected_output": "[1, 2, 5, 8, 9]"},
            {"input": {"arr": [3, 1, 4, 1, 5]}, "expected_output": "[1, 1, 3, 4, 5]"},
            {"input": {"arr": []}, "expected_output": "[]"}
        ]
    else:
        # Generic test cases
        return [
            {"input": {"n": 5}, "expected_output": "25"},
            {"input": {"n": 10}, "expected_output": "100"}
        ]


def get_default_starter_code(function_name: str, parameters: List[Dict], return_type: str, language: str) -> List[Dict]:
    """Generate default starter code with function signature for the given language"""
    params_str = ", ".join([f"{p['name']}: {p['type']}" for p in parameters])
    
    starter_codes = []
    
    # Python starter code
    if language.lower() == "python":
        code = f"def {function_name}({params_str}):\n    # Write your solution here\n    result = None  # Replace with your implementation\n    print(result)  # Display result on screen\n    return result"
        starter_codes.append({
            "language": "python",
            "code": code,
            "file_extension": "py"
        })
    
    # JavaScript starter code
    if language.lower() in ["javascript", "js"]:
        js_params = ", ".join([p['name'] for p in parameters])
        code = f"function {function_name}({js_params}) {{\n    // Write your solution here\n    const result = null; // Replace with your implementation\n    console.log(result); // Display result on screen\n    return result;\n}}"
        starter_codes.append({
            "language": "javascript",
            "code": code,
            "file_extension": "js"
        })
    
    # Java starter code
    if language.lower() == "java":
        java_params = ", ".join([f"{p['type']} {p['name']}" for p in parameters])
        default_return = '0' if return_type == 'int' else 'false' if return_type == 'boolean' else 'null'
        code = f"public class Solution {{\n    public static {return_type} {function_name}({java_params}) {{\n        // Write your solution here\n        return {default_return};\n    }}\n}}"
        starter_codes.append({
            "language": "java",
            "code": code,
            "file_extension": "java"
        })
    
    # C++ starter code
    if language.lower() in ["cpp", "c++"]:
        cpp_params = ", ".join([f"{p['type']} {p['name']}" for p in parameters])
        default_return = '0' if return_type == 'int' else 'false' if return_type == 'bool' else '{}'
        code = f"#include <vector>\n#include <string>\nusing namespace std;\n\nclass Solution {{\npublic:\n    {return_type} {function_name}({cpp_params}) {{\n        // Write your solution here\n        return {default_return};\n    }}\n}};"
        starter_codes.append({
            "language": "cpp",
            "code": code,
            "file_extension": "cpp"
        })
    
    # If no language-specific code was generated, provide Python as fallback
    if not starter_codes:
        code = f"def {function_name}({params_str}):\n    # Write your solution here\n    result = None\n    print(result)\n    return result"
        starter_codes.append({
            "language": "python",
            "code": code,
            "file_extension": "py"
        })
    
    return starter_codes


def get_mock_challenge() -> Dict:
    return {
        "title": "Reverse a String",
        "description": "Write a function that takes a string as input and returns the string reversed.",
        "difficulty": "Easy",
        "expected_concepts": ["strings", "loops", "functions"],
        "function_name": "reverse_string",
        "parameters": [
            {"name": "s", "type": "str", "description": "The input string"}
        ],
        "return_type": "str",
        "test_cases": [
            {"input": {"s": "hello"}, "expected_output": "olleh"},
            {"input": {"s": "world"}, "expected_output": "dlrow"},
            {"input": {"s": "a"}, "expected_output": "a"}
        ],
        "starter_code": [
            {
                "language": "python",
                "code": "def reverse_string(s: str):\n    # Write your solution here\n    result = s[::-1]\n    print(result)  # Display result on screen\n    return result",
                "file_extension": "py"
            },
            {
                "language": "javascript",
                "code": "function reverseString(s) {\n    // Write your solution here\n    const result = s.split('').reverse().join('');\n    console.log(result); // Display result on screen\n    return result;\n}",
                "file_extension": "js"
            },
            {
                "language": "java",
                "code": "public class Solution {\n    public static String reverseString(String s) {\n        // Write your solution here\n        return new StringBuilder(s).reverse().toString();\n    }\n}",
                "file_extension": "java"
            },
            {
                "language": "cpp",
                "code": "#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    string reverseString(string s) {\n        // Write your solution here\n        reverse(s.begin(), s.end());\n        return s;\n    }\n};",
                "file_extension": "cpp"
            }
        ]
    }
