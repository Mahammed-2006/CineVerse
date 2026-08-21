"""
Sample problems data for the coding platform
Contains function-based problem definitions with starter code for multiple languages
"""

SAMPLE_PROBLEMS = [
    {
        "title": "Reverse String",
        "title_slug": "reverse-string",
        "difficulty": "Easy",
        "category": "Strings",
        "tags": ["strings", "two-pointers"],
        "function_name": "reverse_string",
        "parameters": [
            {"name": "s", "type": "str", "description": "The input string"}
        ],
        "return_type": "str",
        "description": "Write a function that takes a string as input and returns the string reversed.",
        "examples": [
            {
                "input": {"s": "hello"},
                "output": "olleh",
                "explanation": "Reversing 'hello' gives 'olleh'"
            },
            {
                "input": {"s": "racecar"},
                "output": "racecar",
                "explanation": "A palindrome remains the same when reversed"
            }
        ],
        "constraints": [
            "1 <= s.length <= 10^5",
            "s consists of printable ASCII characters"
        ],
        "input_format": "A single string s",
        "output_format": "The reversed string",
        "test_cases": [
            {"input": {"s": "hello"}, "expected_output": "olleh", "is_hidden": False},
            {"input": {"s": "world"}, "expected_output": "dlrow", "is_hidden": False},
            {"input": {"s": "a"}, "expected_output": "a", "is_hidden": False},
            {"input": {"s": ""}, "expected_output": "", "is_hidden": True},
            {"input": {"s": "abcdefghijklmnopqrstuvwxyz"}, "expected_output": "zyxwvutsrqponmlkjihgfedcba", "is_hidden": True}
        ],
        "starter_code": [
            {
                "language": "python",
                "code": "def reverse_string(s):\n    # Write your solution here\n    result = s[::-1]\n    print(result)  # Display result on screen\n    return result",
                "file_extension": "py"
            },
            {
                "language": "javascript",
                "code": "function reverseString(s) {\n    // Write your solution here\n    const result = s.split('').reverse().join('');\n    console.log(result); // Display result on screen\n    return result;\n}",
                "file_extension": "js"
            },
            {
                "language": "java",
                "code": "class Solution {\n    public String reverseString(String s) {\n        // Write your solution here\n        return new StringBuilder(s).reverse().toString();\n    }\n}",
                "file_extension": "java"
            },
            {
                "language": "cpp",
                "code": "#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    string reverseString(string s) {\n        // Write your solution here\n        reverse(s.begin(), s.end());\n        return s;\n    }\n};",
                "file_extension": "cpp"
            }
        ],
        "order": 1
    },
    {
        "title": "Two Sum",
        "title_slug": "two-sum",
        "difficulty": "Easy",
        "category": "Arrays",
        "tags": ["arrays", "hash-table"],
        "function_name": "two_sum",
        "parameters": [
            {"name": "nums", "type": "List[int]", "description": "Array of integers"},
            {"name": "target", "type": "int", "description": "Target sum"}
        ],
        "return_type": "List[int]",
        "description": "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
        "examples": [
            {
                "input": {"nums": [2, 7, 11, 15], "target": 9},
                "output": [0, 1],
                "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]"
            },
            {
                "input": {"nums": [3, 2, 4], "target": 6},
                "output": [1, 2],
                "explanation": "Because nums[1] + nums[2] == 6, we return [1, 2]"
            }
        ],
        "constraints": [
            "2 <= nums.length <= 10^4",
            "-10^9 <= nums[i] <= 10^9",
            "-10^9 <= target <= 10^9",
            "Only one valid answer exists"
        ],
        "input_format": "nums: List[int], target: int",
        "output_format": "List[int] - indices of the two numbers",
        "test_cases": [
            {"input": {"nums": [2, 7, 11, 15], "target": 9}, "expected_output": "[0, 1]", "is_hidden": False},
            {"input": {"nums": [3, 2, 4], "target": 6}, "expected_output": "[1, 2]", "is_hidden": False},
            {"input": {"nums": [3, 3], "target": 6}, "expected_output": "[0, 1]", "is_hidden": True}
        ],
        "starter_code": [
            {
                "language": "python",
                "code": "def two_sum(nums, target):\n    # Write your solution here\n    # Use a hash map for O(n) time complexity\n    result = []\n    # Your code here\n    print(result)  # Display result on screen\n    return result",
                "file_extension": "py"
            },
            {
                "language": "javascript",
                "code": "function twoSum(nums, target) {\n    // Write your solution here\n    // Use a hash map for O(n) time complexity\n    const result = [];\n    // Your code here\n    console.log(result); // Display result on screen\n    return result;\n}",
                "file_extension": "js"
            },
            {
                "language": "java",
                "code": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        // Use a hash map for O(n) time complexity\n        return new int[]{0, 0};\n    }\n}",
                "file_extension": "java"
            },
            {
                "language": "cpp",
                "code": "#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        // Use a hash map for O(n) time complexity\n        return {0, 0};\n    }\n};",
                "file_extension": "cpp"
            }
        ],
        "order": 2
    },
    {
        "title": "Palindrome Number",
        "title_slug": "palindrome-number",
        "difficulty": "Easy",
        "category": "Math",
        "tags": ["math"],
        "function_name": "is_palindrome",
        "parameters": [
            {"name": "x", "type": "int", "description": "The integer to check"}
        ],
        "return_type": "bool",
        "description": "Given an integer x, return true if x is a palindrome, and false otherwise. An integer is a palindrome when it reads the same forward and backward.",
        "examples": [
            {
                "input": {"x": 121},
                "output": True,
                "explanation": "121 reads as 121 from left to right and from right to left"
            },
            {
                "input": {"x": -121},
                "output": False,
                "explanation": "From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome"
            }
        ],
        "constraints": [
            "-2^31 <= x <= 2^31 - 1"
        ],
        "input_format": "A single integer x",
        "output_format": "Boolean - true if palindrome, false otherwise",
        "test_cases": [
            {"input": {"x": 121}, "expected_output": "True", "is_hidden": False},
            {"input": {"x": -121}, "expected_output": "False", "is_hidden": False},
            {"input": {"x": 10}, "expected_output": "False", "is_hidden": True}
        ],
        "starter_code": [
            {
                "language": "python",
                "code": "def is_palindrome(x):\n    # Write your solution here\n    # Try solving without converting to string\n    result = str(x) == str(x)[::-1]\n    print(result)  # Display result on screen\n    return result",
                "file_extension": "py"
            },
            {
                "language": "javascript",
                "code": "function isPalindrome(x) {\n    // Write your solution here\n    // Try solving without converting to string\n    const result = x.toString() === x.toString().split('').reverse().join('');\n    console.log(result); // Display result on screen\n    return result;\n}",
                "file_extension": "js"
            },
            {
                "language": "java",
                "code": "class Solution {\n    public boolean isPalindrome(int x) {\n        // Write your solution here\n        // Try solving without converting to string\n        return false;\n    }\n}",
                "file_extension": "java"
            },
            {
                "language": "cpp",
                "code": "class Solution {\npublic:\n    bool isPalindrome(int x) {\n        // Write your solution here\n        // Try solving without converting to string\n        return false;\n    }\n};",
                "file_extension": "cpp"
            }
        ],
        "order": 3
    },
    {
        "title": "Maximum Subarray",
        "title_slug": "maximum-subarray",
        "difficulty": "Medium",
        "category": "Arrays",
        "tags": ["arrays", "dynamic-programming", "divide-and-conquer"],
        "function_name": "max_sub_array",
        "parameters": [
            {"name": "nums", "type": "List[int]", "description": "Array of integers"}
        ],
        "return_type": "int",
        "description": "Given an integer array nums, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.",
        "examples": [
            {
                "input": {"nums": [-2, 1, -3, 4, -1, 2, 1, -5, 4]},
                "output": 6,
                "explanation": "The subarray [4,-1,2,1] has the largest sum = 6"
            },
            {
                "input": {"nums": [1]},
                "output": 1,
                "explanation": "The subarray [1] has the largest sum = 1"
            }
        ],
        "constraints": [
            "1 <= nums.length <= 10^5",
            "-10^4 <= nums[i] <= 10^4"
        ],
        "input_format": "nums: List[int]",
        "output_format": "int - maximum sum of contiguous subarray",
        "test_cases": [
            {"input": {"nums": [-2, 1, -3, 4, -1, 2, 1, -5, 4]}, "expected_output": "6", "is_hidden": False},
            {"input": {"nums": [1]}, "expected_output": "1", "is_hidden": False},
            {"input": {"nums": [5, 4, -1, 7, 8]}, "expected_output": "23", "is_hidden": True}
        ],
        "starter_code": [
            {
                "language": "python",
                "code": "def max_sub_array(nums):\n    # Write your solution here\n    # Kadane's algorithm - O(n) time complexity\n    result = nums[0]\n    current_sum = 0\n    for num in nums:\n        current_sum = max(num, current_sum + num)\n        result = max(result, current_sum)\n    print(result)  # Display result on screen\n    return result",
                "file_extension": "py"
            },
            {
                "language": "javascript",
                "code": "function maxSubArray(nums) {\n    // Write your solution here\n    // Kadane's algorithm - O(n) time complexity\n    let result = nums[0];\n    let currentSum = 0;\n    for (const num of nums) {\n        currentSum = Math.max(num, currentSum + num);\n        result = Math.max(result, currentSum);\n    }\n    console.log(result); // Display result on screen\n    return result;\n}",
                "file_extension": "js"
            },
            {
                "language": "java",
                "code": "class Solution {\n    public int maxSubArray(int[] nums) {\n        // Write your solution here\n        // Kadane's algorithm - O(n) time complexity\n        return 0;\n    }\n}",
                "file_extension": "java"
            },
            {
                "language": "cpp",
                "code": "#include <vector>\n#include <algorithm>\nusing namespace std;\n\nclass Solution {\npublic:\n    int maxSubArray(vector<int>& nums) {\n        // Write your solution here\n        // Kadane's algorithm - O(n) time complexity\n        return 0;\n    }\n};",
                "file_extension": "cpp"
            }
        ],
        "order": 4
    },
    {
        "title": "Valid Parentheses",
        "title_slug": "valid-parentheses",
        "difficulty": "Easy",
        "category": "Stack",
        "tags": ["stack", "string"],
        "function_name": "is_valid",
        "parameters": [
            {"name": "s", "type": "str", "description": "String containing only parentheses"}
        ],
        "return_type": "bool",
        "description": "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. An input string is valid if: Open brackets must be closed by the same type of brackets, and open brackets must be closed in the correct order.",
        "examples": [
            {
                "input": {"s": "()"},
                "output": True,
                "explanation": "Valid parentheses"
            },
            {
                "input": {"s": "()[]{}"},
                "output": True,
                "explanation": "Valid parentheses"
            },
            {
                "input": {"s": "(]"},
                "output": False,
                "explanation": "Invalid parentheses"
            }
        ],
        "constraints": [
            "1 <= s.length <= 10^4",
            "s consists of parentheses only '()[]{}'"
        ],
        "input_format": "A single string s",
        "output_format": "Boolean - true if valid, false otherwise",
        "test_cases": [
            {"input": {"s": "()"}, "expected_output": "True", "is_hidden": False},
            {"input": {"s": "()[]{}"}, "expected_output": "True", "is_hidden": False},
            {"input": {"s": "(]"}, "expected_output": "False", "is_hidden": False},
            {"input": {"s": "([)]"}, "expected_output": "False", "is_hidden": True}
        ],
        "starter_code": [
            {
                "language": "python",
                "code": "def is_valid(s):\n    # Write your solution here\n    # Use a stack data structure\n    stack = []\n    mapping = {')': '(', '}': '{', ']': '['}\n    for char in s:\n        if char in mapping:\n            if not stack or stack.pop() != mapping[char]:\n                result = False\n                print(result)\n                return result\n        else:\n            stack.append(char)\n    result = len(stack) == 0\n    print(result)  # Display result on screen\n    return result",
                "file_extension": "py"
            },
            {
                "language": "javascript",
                "code": "function isValid(s) {\n    // Write your solution here\n    // Use a stack data structure\n    const stack = [];\n    const mapping = {')': '(', '}': '{', ']': '['};\n    for (const char of s) {\n        if (mapping[char]) {\n            if (!stack.length || stack.pop() !== mapping[char]) {\n                const result = false;\n                console.log(result);\n                return result;\n            }\n        } else {\n            stack.push(char);\n        }\n    }\n    const result = stack.length === 0;\n    console.log(result); // Display result on screen\n    return result;\n}",
                "file_extension": "js"
            },
            {
                "language": "java",
                "code": "class Solution {\n    public boolean isValid(String s) {\n        // Write your solution here\n        // Use a stack data structure\n        return false;\n    }\n}",
                "file_extension": "java"
            },
            {
                "language": "cpp",
                "code": "#include <stack>\n#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValid(string s) {\n        // Write your solution here\n        // Use a stack data structure\n        return false;\n    }\n};",
                "file_extension": "cpp"
            }
        ],
        "order": 5
    }
]


async def seed_problems():
    """Seed the database with sample problems"""
    from app.models.problem import Problem, Parameter, TestCase, StarterCode
    from app.core.database import client
    
    # Check if database is connected
    if not client:
        print("Database not connected. Please run connect_to_mongo() first.")
        return
    
    for problem_data in SAMPLE_PROBLEMS:
        # Check if problem already exists
        existing = await Problem.find_one({"title_slug": problem_data["title_slug"]})
        if not existing:
            # Convert parameter dicts to Parameter objects
            parameters = [Parameter(**p) for p in problem_data["parameters"]]
            
            # Convert test case dicts to TestCase objects
            test_cases = [TestCase(**tc) for tc in problem_data["test_cases"]]
            
            # Convert starter code dicts to StarterCode objects
            starter_code = [StarterCode(**sc) for sc in problem_data["starter_code"]]
            
            # Create problem with converted objects
            problem_dict = problem_data.copy()
            problem_dict["parameters"] = parameters
            problem_dict["test_cases"] = test_cases
            problem_dict["starter_code"] = starter_code
            
            problem = Problem(**problem_dict)
            await problem.save()
            print(f"Created problem: {problem_data['title']}")
        else:
            print(f"Problem already exists: {problem_data['title']}")


if __name__ == "__main__":
    import asyncio
    import sys
    import os
    
    # Add parent directory to path
    sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
    
    from app.core.database import connect_to_mongo, close_mongo_connection
    
    async def main():
        await connect_to_mongo()
        await seed_problems()
        await close_mongo_connection()
    
    asyncio.run(main())
