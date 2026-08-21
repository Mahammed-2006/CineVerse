"""
Function-Based Program Examples with Validation Logic
This file demonstrates the proper structure for all program types:
- String programs
- Array programs
- Mathematical programs
- Searching/sorting programs
- Data-structure programs

Each program follows the structure:
1. Function with appropriate name and parameters
2. Function returns the result
3. Test code calls the function
4. Validation logic checks correctness
5. Clear output indicating Correct/Incorrect with expected vs actual
"""

# ============================================
# STRING PROGRAMS
# ============================================

def reverse_string(s: str) -> str:
    """Reverse a given string"""
    result = s[::-1]
    print(result)  # Display result on screen
    return result


# Test reverse_string
sample_input = "hello"
expected_output = "olleh"
actual_output = reverse_string(sample_input)

if actual_output == expected_output:
    print("reverse_string: Correct")
else:
    print("reverse_string: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def is_palindrome(s: str) -> bool:
    """Check if a string is a palindrome"""
    result = s == s[::-1]
    print(result)  # Display result on screen
    return result


# Test is_palindrome
sample_input = "racecar"
expected_output = True
actual_output = is_palindrome(sample_input)

if actual_output == expected_output:
    print("is_palindrome: Correct")
else:
    print("is_palindrome: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def count_vowels(s: str) -> int:
    """Count the number of vowels in a string"""
    vowels = "aeiouAEIOU"
    count = 0
    for char in s:
        if char in vowels:
            count += 1
    print(count)  # Display result on screen
    return count


# Test count_vowels
sample_input = "hello world"
expected_output = 3
actual_output = count_vowels(sample_input)

if actual_output == expected_output:
    print("count_vowels: Correct")
else:
    print("count_vowels: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


# ============================================
# ARRAY PROGRAMS
# ============================================

def array_sum(arr: list) -> int:
    """Calculate the sum of all elements in an array"""
    result = sum(arr)
    print(result)  # Display result on screen
    return result


# Test array_sum
sample_input = [1, 2, 3, 4, 5]
expected_output = 15
actual_output = array_sum(sample_input)

if actual_output == expected_output:
    print("array_sum: Correct")
else:
    print("array_sum: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def find_max(arr: list) -> int:
    """Find the maximum value in an array"""
    if not arr:
        result = None
    else:
        max_val = arr[0]
        for num in arr:
            if num > max_val:
                max_val = num
        result = max_val
    print(result)  # Display result on screen
    return result


# Test find_max
sample_input = [3, 7, 2, 9, 1]
expected_output = 9
actual_output = find_max(sample_input)

if actual_output == expected_output:
    print("find_max: Correct")
else:
    print("find_max: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def reverse_array(arr: list) -> list:
    """Reverse an array in place"""
    result = arr[::-1]
    print(result)  # Display result on screen
    return result


# Test reverse_array
sample_input = [1, 2, 3, 4, 5]
expected_output = [5, 4, 3, 2, 1]
actual_output = reverse_array(sample_input)

if actual_output == expected_output:
    print("reverse_array: Correct")
else:
    print("reverse_array: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


# ============================================
# MATHEMATICAL PROGRAMS
# ============================================

def factorial(n: int) -> int:
    """Calculate the factorial of a number"""
    if n == 0 or n == 1:
        result = 1
    else:
        result = 1
        for i in range(2, n + 1):
            result *= i
    print(result)  # Display result on screen
    return result


# Test factorial
sample_input = 5
expected_output = 120
actual_output = factorial(sample_input)

if actual_output == expected_output:
    print("factorial: Correct")
else:
    print("factorial: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def is_prime(n: int) -> bool:
    """Check if a number is prime"""
    if n < 2:
        result = False
    else:
        result = True
        for i in range(2, int(n ** 0.5) + 1):
            if n % i == 0:
                result = False
                break
    print(result)  # Display result on screen
    return result


# Test is_prime
sample_input = 7
expected_output = True
actual_output = is_prime(sample_input)

if actual_output == expected_output:
    print("is_prime: Correct")
else:
    print("is_prime: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def fibonacci(n: int) -> int:
    """Calculate the nth Fibonacci number"""
    if n <= 0:
        result = 0
    elif n == 1:
        result = 1
    else:
        a, b = 0, 1
        for _ in range(2, n + 1):
            a, b = b, a + b
        result = b
    print(result)  # Display result on screen
    return result


# Test fibonacci
sample_input = 10
expected_output = 55
actual_output = fibonacci(sample_input)

if actual_output == expected_output:
    print("fibonacci: Correct")
else:
    print("fibonacci: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def gcd(a: int, b: int) -> int:
    """Calculate the greatest common divisor using Euclidean algorithm"""
    x, y = a, b
    while y:
        x, y = y, x % y
    result = x
    print(result)  # Display result on screen
    return result


# Test gcd
sample_input_a = 48
sample_input_b = 18
expected_output = 6
actual_output = gcd(sample_input_a, sample_input_b)

if actual_output == expected_output:
    print("gcd: Correct")
else:
    print("gcd: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


# ============================================
# SEARCHING/SORTING PROGRAMS
# ============================================

def linear_search(arr: list, target: int) -> int:
    """Search for an element using linear search, return index or -1 if not found"""
    result = -1
    for i, val in enumerate(arr):
        if val == target:
            result = i
            break
    print(result)  # Display result on screen
    return result


# Test linear_search
sample_input_arr = [1, 2, 3, 4, 5]
sample_input_target = 3
expected_output = 2
actual_output = linear_search(sample_input_arr, sample_input_target)

if actual_output == expected_output:
    print("linear_search: Correct")
else:
    print("linear_search: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def binary_search(arr: list, target: int) -> int:
    """Search for an element using binary search (array must be sorted), return index or -1"""
    left, right = 0, len(arr) - 1
    result = -1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            result = mid
            break
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    print(result)  # Display result on screen
    return result


# Test binary_search
sample_input_arr = [1, 2, 3, 4, 5, 6, 7, 8, 9]
sample_input_target = 5
expected_output = 4
actual_output = binary_search(sample_input_arr, sample_input_target)

if actual_output == expected_output:
    print("binary_search: Correct")
else:
    print("binary_search: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def bubble_sort(arr: list) -> list:
    """Sort an array using bubble sort algorithm"""
    n = len(arr)
    arr = arr.copy()  # Don't modify original
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    result = arr
    print(result)  # Display result on screen
    return result


# Test bubble_sort
sample_input = [64, 34, 25, 12, 22, 11, 90]
expected_output = [11, 12, 22, 25, 34, 64, 90]
actual_output = bubble_sort(sample_input)

if actual_output == expected_output:
    print("bubble_sort: Correct")
else:
    print("bubble_sort: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


# ============================================
# DATA-STRUCTURE PROGRAMS
# ============================================

def stack_push_pop(operations: list) -> list:
    """Simulate stack operations: push and pop, return final stack state"""
    stack = []
    for op in operations:
        if op[0] == "push":
            stack.append(op[1])
        elif op[0] == "pop" and stack:
            stack.pop()
    result = stack
    print(result)  # Display result on screen
    return result


# Test stack_push_pop
sample_input = [("push", 1), ("push", 2), ("pop",), ("push", 3)]
expected_output = [1, 3]
actual_output = stack_push_pop(sample_input)

if actual_output == expected_output:
    print("stack_push_pop: Correct")
else:
    print("stack_push_pop: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def queue_enqueue_dequeue(operations: list) -> list:
    """Simulate queue operations: enqueue and dequeue, return final queue state"""
    from collections import deque
    queue = deque()
    for op in operations:
        if op[0] == "enqueue":
            queue.append(op[1])
        elif op[0] == "dequeue" and queue:
            queue.popleft()
    result = list(queue)
    print(result)  # Display result on screen
    return result


# Test queue_enqueue_dequeue
sample_input = [("enqueue", 1), ("enqueue", 2), ("dequeue",), ("enqueue", 3)]
expected_output = [2, 3]
actual_output = queue_enqueue_dequeue(sample_input)

if actual_output == expected_output:
    print("queue_enqueue_dequeue: Correct")
else:
    print("queue_enqueue_dequeue: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def hash_table_insert_get(operations: list) -> dict:
    """Simulate hash table operations: insert and get, return final state"""
    hash_table = {}
    results = {}
    for op in operations:
        if op[0] == "insert":
            hash_table[op[1]] = op[2]
        elif op[0] == "get":
            results[op[1]] = hash_table.get(op[1], None)
    result = {"final_state": hash_table, "get_results": results}
    print(result)  # Display result on screen
    return result


# Test hash_table_insert_get
sample_input = [("insert", "name", "Alice"), ("insert", "age", 25), ("get", "name")]
expected_output = {
    "final_state": {"name": "Alice", "age": 25},
    "get_results": {"name": "Alice"}
}
actual_output = hash_table_insert_get(sample_input)

if actual_output == expected_output:
    print("hash_table_insert_get: Correct")
else:
    print("hash_table_insert_get: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


def linked_list_reverse(values: list) -> list:
    """Simulate reversing a linked list, return reversed values"""
    result = values[::-1]
    print(result)  # Display result on screen
    return result


# Test linked_list_reverse
sample_input = [1, 2, 3, 4, 5]
expected_output = [5, 4, 3, 2, 1]
actual_output = linked_list_reverse(sample_input)

if actual_output == expected_output:
    print("linked_list_reverse: Correct")
else:
    print("linked_list_reverse: Incorrect")
    print("Expected:", expected_output)
    print("Actual:", actual_output)


print("\n" + "="*50)
print("All function-based program examples completed")
print("="*50)
