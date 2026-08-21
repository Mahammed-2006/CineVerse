import httpx
from typing import Dict, Optional
import re

LEETCODE_API_BASE = "https://alfa-leetcode-api.onrender.com"


def strip_html_tags(text: str) -> str:
    """Remove HTML tags from text and clean up formatting"""
    # Replace block-level elements with newlines
    text = re.sub(r'<(p|div|br\s*/?|li)[^>]*>', '\n', text, flags=re.IGNORECASE)
    # Replace ending block-level elements with newlines
    text = re.sub(r'</(p|div|li|ul|ol)>', '\n', text, flags=re.IGNORECASE)
    # Give Example and Constraints double newlines
    text = re.sub(r'<strong[^>]*>\s*Example', '\n\nExample', text, flags=re.IGNORECASE)
    text = re.sub(r'<strong[^>]*>\s*Constraints', '\n\nConstraints', text, flags=re.IGNORECASE)
    
    # Remove all remaining HTML tags
    text = re.sub(r'<[^>]+>', '', text)
    
    # Clean up HTML entities
    text = re.sub(r'&lt;', '<', text)
    text = re.sub(r'&gt;', '>', text)
    text = re.sub(r'&amp;', '&', text)
    text = re.sub(r'&quot;', '"', text)
    text = re.sub(r'&#39;', "'", text)
    text = re.sub(r'&nbsp;', ' ', text)
    
    # Clean up extra whitespace but preserve intentional newlines
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r'\n\s*\n+', '\n\n', text)
    
    return text.strip()


async def get_daily_problem() -> Optional[Dict]:
    """Fetch the daily LeetCode problem from alfa-leetcode-api"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{LEETCODE_API_BASE}/daily")
            if response.status_code == 200:
                data = response.json()
                raw_description = data.get("question", "No description available")
                clean_description = strip_html_tags(raw_description)
                
                return {
                    "title": data.get("questionTitle", "Daily Challenge"),
                    "description": clean_description,
                    "difficulty": data.get("difficulty", "Medium"),
                    "title_slug": data.get("titleSlug", ""),
                    "topic_tags": [tag.get("name", "") for tag in data.get("topicTags", [])],
                    "code_snippets": data.get("codeSnippets", [])
                }
            else:
                print(f"Failed to fetch daily problem: {response.status_code}")
                return None
    except Exception as e:
        print(f"Error fetching daily problem: {e}")
        return None


async def get_problem_by_slug(title_slug: str) -> Optional[Dict]:
    """Fetch a specific problem by title slug"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{LEETCODE_API_BASE}/select", params={"titleSlug": title_slug})
            if response.status_code == 200:
                data = response.json()
                return {
                    "title": data.get("questionTitle", ""),
                    "description": data.get("question", ""),
                    "difficulty": data.get("difficulty", "Medium"),
                    "title_slug": data.get("titleSlug", ""),
                    "topic_tags": [tag.get("name", "") for tag in data.get("topicTags", [])],
                    "code_snippets": data.get("codeSnippets", [])
                }
            else:
                print(f"Failed to fetch problem: {response.status_code}")
                return None
    except Exception as e:
        print(f"Error fetching problem: {e}")
        return None


async def get_problems(limit: int = 10, difficulty: Optional[str] = None, tags: Optional[str] = None) -> Optional[list]:
    """Fetch a list of problems with optional filters"""
    try:
        params = {"limit": limit}
        if difficulty:
            params["difficulty"] = difficulty
        if tags:
            params["tags"] = tags
            
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{LEETCODE_API_BASE}/problems", params=params)
            if response.status_code == 200:
                return response.json()
            else:
                print(f"Failed to fetch problems: {response.status_code}")
                return None
    except Exception as e:
        print(f"Error fetching problems: {e}")
        return None
