import asyncio
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services.code_executor import run_test_cases


async def test_string_program():
    """Test string program with function-based execution"""
    print("Testing string program (reverse_string)...")
    
    code = """
def reverse_string(s):
    return s[::-1]
"""
    
    test_cases = [
        {"params": {"s": "hello"}, "expected_output": "olleh"},
        {"params": {"s": "world"}, "expected_output": "dlrow"},
        {"params": {"s": "a"}, "expected_output": "a"}
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert all(r["passed"] for r in results), f"Some tests failed: {results}"
    print("✓ String program tests passed")


async def test_array_program():
    """Test array program with function-based execution"""
    print("\nTesting array program (array_sum)...")
    
    code = """
def array_sum(arr):
    return sum(arr)
"""
    
    test_cases = [
        {"params": {"arr": [1, 2, 3, 4, 5]}, "expected_output": "15"},
        {"params": {"arr": [10, 20, 30]}, "expected_output": "60"},
        {"params": {"arr": []}, "expected_output": "0"}
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert all(r["passed"] for r in results), f"Some tests failed: {results}"
    print("✓ Array program tests passed")


async def test_math_program():
    """Test mathematical program with function-based execution"""
    print("\nTesting math program (factorial)...")
    
    code = """
def factorial(n):
    if n == 0 or n == 1:
        return 1
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result
"""
    
    test_cases = [
        {"params": {"n": 5}, "expected_output": "120"},
        {"params": {"n": 3}, "expected_output": "6"},
        {"params": {"n": 0}, "expected_output": "1"}
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert all(r["passed"] for r in results), f"Some tests failed: {results}"
    print("✓ Math program tests passed")


async def test_search_program():
    """Test searching program with function-based execution"""
    print("\nTesting search program (linear_search)...")
    
    code = """
def linear_search(arr, target):
    for i, val in enumerate(arr):
        if val == target:
            return i
    return -1
"""
    
    test_cases = [
        {"params": {"arr": [1, 2, 3, 4, 5], "target": 3}, "expected_output": "2"},
        {"params": {"arr": [10, 20, 30], "target": 20}, "expected_output": "1"},
        {"params": {"arr": [1, 2, 3], "target": 5}, "expected_output": "-1"}
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert all(r["passed"] for r in results), f"Some tests failed: {results}"
    print("✓ Search program tests passed")


async def test_sort_program():
    """Test sorting program with function-based execution"""
    print("\nTesting sort program (bubble_sort)...")
    
    code = """
def bubble_sort(arr):
    n = len(arr)
    arr = arr.copy()
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr
"""
    
    test_cases = [
        {"params": {"arr": [5, 2, 8, 1, 9]}, "expected_output": "[1, 2, 5, 8, 9]"},
        {"params": {"arr": [3, 1, 4, 1, 5]}, "expected_output": "[1, 1, 3, 4, 5]"},
        {"params": {"arr": []}, "expected_output": "[]"}
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert all(r["passed"] for r in results), f"Some tests failed: {results}"
    print("✓ Sort program tests passed")


async def test_data_structure_program():
    """Test data-structure program with function-based execution"""
    print("\nTesting data-structure program (stack operations)...")
    
    code = """
def stack_push_pop(operations):
    stack = []
    for op in operations:
        if op[0] == "push":
            stack.append(op[1])
        elif op[0] == "pop" and stack:
            stack.pop()
    return stack
"""
    
    test_cases = [
        {"params": {"operations": [("push", 1), ("push", 2), ("pop",), ("push", 3)]}, "expected_output": "[1, 3]"},
        {"params": {"operations": [("push", 10), ("pop",), ("pop",)]}, "expected_output": "[]"},
        {"params": {"operations": []}, "expected_output": "[]"}
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert all(r["passed"] for r in results), f"Some tests failed: {results}"
    print("✓ Data-structure program tests passed")


async def test_backward_compatibility():
    """Test that stdin-based execution still works for backward compatibility"""
    print("\nTesting backward compatibility (stdin-based)...")
    
    code = """
s = input()
print(s[::-1])
"""
    
    test_cases = [
        {"input": "hello", "expected_output": "olleh"},
        {"input": "world", "expected_output": "dlrow"}
    ]
    
    results = await run_test_cases(code, "python", test_cases)
    
    assert all(r["passed"] for r in results), f"Some tests failed: {results}"
    print("✓ Backward compatibility tests passed")


async def main():
    """Run all integration tests"""
    print("=" * 60)
    print("Function-Based Execution Integration Tests")
    print("=" * 60)
    
    try:
        await test_string_program()
        await test_array_program()
        await test_math_program()
        await test_search_program()
        await test_sort_program()
        await test_data_structure_program()
        await test_backward_compatibility()
        
        print("\n" + "=" * 60)
        print("All integration tests passed! ✓")
        print("=" * 60)
    except Exception as e:
        print(f"\n✗ Test failed: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    asyncio.run(main())
