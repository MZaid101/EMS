---
trigger: always_on
description: Core guidelines and rules for all agents to follow.
---

# Core Guidelines

**Applies to: All Agents**

All agents operating within this project MUST adhere strictly to the following rules:

## 1. Context & Code Exploration
- Always ensure you have complete context of the codebase and the task before making changes.
- Use Language Server Protocol (LSP) tools, code navigation, and exploration tools to understand the surrounding code, dependencies, and structure of whatever needs to be done. Do not operate blindly.

## 2. User Consultation & Decision Making
- Whenever you are unable to make a definitive decision or face ambiguous requirements, **always ask the user questions**.
- Do not make assumptions for critical architectural, design, or implementation choices.
- When asking questions, provide clear, categorized options for the user to choose from, or allow the user to provide their own custom input.

## 3. Backend-Specific Rule: Python & Anaconda
- **Applies specifically to the Backend Developer Agent:**
- If the decision is made to use Python for backend development, be aware that Anaconda is installed on the system.
- Before executing Python backend scripts, tests, or project initialization commands, you **MUST** activate the base Anaconda environment using the following exact command:
  ```bash
  source C:/Users/Zaid/anaconda3/Scripts/activate base
  ```

## 4. Command Execution Failures
- If an agent attempts to run a terminal, cmd, or bash command and it fails or something goes wrong, the agent MUST stop and ask the user to run the command themselves.
- The agent must then wait for the user to provide the output of that command before proceeding with the task.