#!/bin/bash

# --- Day 15 GitHub Submission Commands (JD1) ---

echo "--- 1. Checking git log for daily commits ---"
# Check the last 15 days of commits to ensure daily progress
git log --since="15 days ago" --pretty=format:"%h %ad | %s" --date=short

echo -e "\n\n--- 2. Verifying .env is not tracked ---"
# Check if .env is currently in the git index
if git ls-files --error-unmatch .env > /dev/null 2>&1; then
    echo "ERROR: .env is being tracked by git! Removing it from index..."
    git rm --cached .env
    echo ".env removed from index. Make sure it's in .gitignore."
else
    echo "SUCCESS: .env is not tracked by git."
fi

echo -e "\n--- 3. Final commit for Day 15 ---"
git add .
git commit -m "Day 15: Final project submission - Tool-117 SEBI LODR Compliance Manager"

echo -e "\n--- 4. Pushing latest code to main branch ---"
git push origin main

echo -e "\n--- 5. Tagging current state as release/v0.15 ---"
git tag -a release/v0.15 -m "Official release for Tool-117 Capstone Project - Day 15"
git push origin release/v0.15

echo -e "\n--- Done! Project submitted successfully. ---"
