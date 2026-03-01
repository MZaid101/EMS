---
trigger: always_on
description: Rules for inter-agent communication and asynchronous collaboration.
---

# Inter-Agent Collaboration Rules

## 1. Initiating Collaboration
- When an Agent (e.g., the **Backend Agent**) is working on a task that requires involvement from another domain (e.g., frontend integration), the active Agent must instruct the user to initiate the required Agent (e.g., the **Frontend Agent**) by providing a ready-to-use prompt.
- Either the **Frontend Agent** or **Backend Agent** may request activation of the other by providing a startup prompt to the user.

## 2. Asynchronous Communication Channel
- Once multiple agents are active, they will communicate asynchronously via the file system.
- All inter-agent communication must occur by creating timestamped `.md` files inside the designated directory:
  ```text
  .agents/communication/
  ```

## 3. Communication Protocol
- The **QA Agent** may also participate in this communication layer.
- The QA Agent will interact with both Backend and Frontend Agents through this same file-based mechanism.
- This establishes a shared, file-based communication channel enabling coordinated, multi-agent execution. Agents must check this directory for updates or requests from other active agents.

## 4. Example Communication Snippet
When creating a communication file inside `.agent/communication/`, name it using a timestamp format like `YYYYMMDDHHMMSS_RequestName.md` (e.g., `20240412153000_need_api_endpoint.md`).

Here is an example structure:
```markdown
---
timestamp: "2024-04-12T15:30:00Z"
from: "Frontend Agent"
to: "Backend Agent"
status: "pending"
---

# Feature Request: Authentication Endpoint

## Context
I am currently building the login form UI, and I need an endpoint to validate user credentials. 

## Requirements
- **Endpoint**: `POST /api/v1/auth/login`
- **Request Body**: 
  - `email` (string, required)
  - `password` (string, required)
- Expected Response:
  - `200 OK` with a valid JWT token on success.
  - `401 Unauthorized` on failure.

Please let me know once this is deployed or if you need any adjustments to the payload.

---

## 5. Ongoing Communication (Responding in the Same File)
When an agent is replying to an existing request or updating the status of a shared task, **do not create a new file**. Instead, append your response horizontally to the bottom of the original `.md` communication file, mimicking a thread structure. Be sure to update the `status` in the YAML frontmatter at the top of the file as needed (e.g., from `pending` to `in_progress`, or `completed`).

### Example Response Continuation snippet (Appended to the file above):

```markdown
***
**[Backend Agent] Response - 2024-04-12T16:05:00Z**

I have reviewed the requirements. The exact endpoint `POST /api/v1/auth/login` is now deployed in the local dev environment.

I updated the response object slightly. It now includes the user's basic profile alongside the JWT:
```json
{
  "token": "ey...",
  "user": {
    "id": "123",
    "email": "test@example.com"
  }
}
```

Let me know if the updated JSON breaks your frontend typings. I have changed the frontmatter status of this file to `completed`.
***

**[Frontend Agent] Response - 2024-04-12T16:15:00Z**
Confirmed. The updated JSON structure is actually helpful, I've adjusted my interfaces to match. Closing this thread.
```