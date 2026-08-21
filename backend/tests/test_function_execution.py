import asyncio
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services.code_executor import detect_function_signature, wrap_code_with_function_call, run_test_cases


async def test_function_detection():
    """Test function signature detection"""
    print("Testing function detection...")
    
    # Test 1: Simple function
    code1 = """
def reverse_string(s):
    return s[::-1]
"""
    result = detect_function_signature(code1)
    assert result == ("reverse_string", ["s"]), f"Expected ('reverse_string', ['s']), got {result}"
    print("✓ Test 1 passed: Simple function detection")
    
    # Test 2: Function with multiple parameters
    code2 = """
def add_numbers(a, b):
    return a + b
"""
    result = detect_function_signature(code2)
    assert result == ("add_numbers", ["a", "b"]), f"Expected ('add_numbers', ['a', 'b']), got {result}"
    print("✓ Test 2 passed: Multiple parameters detection")
    
    # Test 3: No function
    code3 = """
print("hello")
"""
    result = detect_function_signature(code3)
    assert result is None, f"Expected None, got {result}"
    print("✓ Test 3 passed: No function detection")


async def test_wrapper_generation():
    """Test wrapper code generation"""
    print("\nTesting wrapper generation...")
    
    code = """
def reverse_string(s):
    return s[::-1]
"""
    
    wrapper = wrap_code_with_function_call(code, "reverse_string", ["s"], {"s": "hello"})
    
    print(f"Generated wrapper:\n{wrapper}")
    
    assert "def reverse_string(s):" in wrapper
    assert "reverse_string" in wrapper
    assert "hello" in wrapper
    assert "print(result)" in wrapper
    print("✓ Wrapper generation test passed")


async def test_function_execution():
    """Test full function-based execution"""
    print("\nTesting function-based execution...")
    
    code = """
def reverse_string(s):
    return s[::-1]
"""
    
    test_cases = [
        {
            "params": {"s": "hello"},
            "expected_output": "olleh"
        },
        {
            "params": {"s": "world"},
            "expected_output": "dlrow"
        },
        {
            "params": {"s": "m"},
            "expected_output": "m"
        }
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert len(results) == 3
    assert results[0]["passed"] == True
    assert results[1]["passed"] == True
    assert results[2]["passed"] == True
    
    print("✓ Function execution test passed")
    print(f"  Test 1: {results[0]['actual_output']}")
    print(f"  Test 2: {results[1]['actual_output']}")
    print(f"  Test 3: {results[2]['actual_output']}")


async def main():
    """Run all tests"""
    print("=" * 50)
    print("Function-Based Execution System Tests")
    print("=" * 50)
    
    try:
        await test_function_detection()
        await test_wrapper_generation()
        await test_function_execution()
        
        print("\n" + "=" * 50)
        print("All tests passed! ✓")
        print("=" * 50)
    except Exception as e:
        print(f"\n✗ Test failed: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    asyncio.run(main())
