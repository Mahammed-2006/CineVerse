import asyncio
import sys
import os

# Add the parent directory to the path so we can import app modules
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.code_executor import run_test_cases


async def test_code_executor_basic():
    """Test basic code execution with test cases"""
    print("Testing basic code execution...")
    
    test_cases = [
        {
            "input": "5\n3\n",
            "expected_output": "8"
        },
        {
            "input": "10\n20\n",
            "expected_output": "30"
        },
        {
            "input": "0\n0\n",
            "expected_output": "0"
        }
    ]
    
    user_code = """
a = int(input())
b = int(input())
print(a + b)
"""
    
    results = await run_test_cases(user_code, "python", test_cases)
    
    # Verify all test cases pass
    assert len(results) == 3, f"Expected 3 results, got {len(results)}"
    assert all(result["passed"] for result in results), "Not all test cases passed"
    
    print("✓ Basic code execution test passed")
    print(f"  - Test case 1: {results[0]}")
    print(f"  - Test case 2: {results[1]}")
    print(f"  - Test case 3: {results[2]}")


async def test_code_executor_failing():
    """Test that failing test cases are properly detected"""
    print("\nTesting failing test case detection...")
    
    test_cases = [
        {
            "input": "5\n",
            "expected_output": "25"
        }
    ]
    
    # Test with incorrect code (adds instead of squares)
    wrong_code = """
x = int(input())
print(x + x)
"""
    
    results = await run_test_cases(wrong_code, "python", test_cases)
    
    # Verify test case fails
    assert len(results) == 1, f"Expected 1 result, got {len(results)}"
    assert not results[0]["passed"], "Test case should have failed"
    assert results[0]["actual_output"] == "10", f"Expected '10', got '{results[0]['actual_output']}'"
    assert results[0]["expected_output"] == "25", f"Expected '25', got '{results[0]['expected_output']}'"
    
    print("✓ Failing test case detection passed")
    print(f"  - Expected: {results[0]['expected_output']}")
    print(f"  - Actual: {results[0]['actual_output']}")


async def test_code_executor_multiple_test_cases():
    """Test code executor with multiple test cases including edge cases"""
    print("\nTesting multiple test cases with edge cases...")
    
    test_cases = [
        {
            "input": "5\n",
            "expected_output": "120"
        },
        {
            "input": "0\n",
            "expected_output": "1"
        },
        {
            "input": "1\n",
            "expected_output": "1"
        }
    ]
    
    # Factorial code
    factorial_code = """
n = int(input())
def factorial(x):
    if x == 0 or x == 1:
        return 1
    return x * factorial(x - 1)
print(factorial(n))
"""
    
    results = await run_test_cases(factorial_code, "python", test_cases)
    
    # Verify all test cases pass
    assert len(results) == 3, f"Expected 3 results, got {len(results)}"
    assert results[0]["passed"] == True, f"Test case 1 failed: {results[0]}"
    assert results[1]["passed"] == True, f"Test case 2 failed: {results[1]}"
    assert results[2]["passed"] == True, f"Test case 3 failed: {results[2]}"
    
    print("✓ Multiple test cases with edge cases passed")
    print(f"  - 5! = {results[0]['actual_output']} (expected: 120)")
    print(f"  - 0! = {results[1]['actual_output']} (expected: 1)")
    print(f"  - 1! = {results[2]['actual_output']} (expected: 1)")


async def test_code_executor_string_operations():
    """Test code executor with string operations"""
    print("\nTesting string operations...")
    
    test_cases = [
        {
            "input": "hello\n",
            "expected_output": "HELLO"
        },
        {
            "input": "world\n",
            "expected_output": "WORLD"
        }
    ]
    
    string_code = """
text = input().strip()
print(text.upper())
"""
    
    results = await run_test_cases(string_code, "python", test_cases)
    
    assert len(results) == 2, f"Expected 2 results, got {len(results)}"
    assert all(result["passed"] for result in results), "Not all string test cases passed"
    
    print("✓ String operations test passed")
    print(f"  - 'hello' -> {results[0]['actual_output']}")
    print(f"  - 'world' -> {results[1]['actual_output']}")


async def test_code_executor_array_sum():
    """Test code executor with array operations"""
    print("\nTesting array sum operations...")
    
    test_cases = [
        {
            "input": "1 2 3\n",
            "expected_output": "6"
        },
        {
            "input": "10 20 30\n",
            "expected_output": "60"
        }
    ]
    
    array_code = """
numbers = list(map(int, input().split()))
print(sum(numbers))
"""
    
    results = await run_test_cases(array_code, "python", test_cases)
    
    assert len(results) == 2, f"Expected 2 results, got {len(results)}"
    assert all(result["passed"] for result in results), "Not all array test cases passed"
    
    print("✓ Array sum operations test passed")
    print(f"  - [1, 2, 3] sum = {results[0]['actual_output']}")
    print(f"  - [10, 20, 30] sum = {results[1]['actual_output']}")


async def main():
    """Run all tests"""
    print("=" * 60)
    print("Running Daily Challenge Test Cases")
    print("=" * 60)
    
    try:
        await test_code_executor_basic()
        await test_code_executor_failing()
        await test_code_executor_multiple_test_cases()
        await test_code_executor_string_operations()
        await test_code_executor_array_sum()
        
        print("\n" + "=" * 60)
        print("✅ All tests passed successfully!")
        print("=" * 60)
        return True
    except Exception as e:
        print(f"\n❌ Test failed with error: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)
