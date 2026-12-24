# Changelog

The main changes in each version. A version is a tag and a [release](https://github.com/microtaro/llm-agents-for-image-annotation/releases) of this repository.

[日本語](CHANGELOG.ja.md)

## 0.7.6.4 - 2026-12-24

### Changed

- When several decisions wait for you in a chat, they are now together in its newest message, with one numbered list: each decision, then "Both" and "Neither" ("All of them" and "None of them" for three or more). Before, each stayed in its own message. An earlier message has a link to the newest one.
- The numbers stay the same after you decide one: the second decision is still 2. "Both" and "Neither" then become "The rest too" and "Not the rest".
- When you choose all of them and one starts annotating with AI, a window first shows the plan, the model, the cost and the limit.
- When you write "do both" in the chat, the AI cannot decide for you. It lists the decisions again, and you choose with a number or a button.

### Fixed

- When one answer made two decisions ready, a number worked only for the second.
- If you changed the name or the purpose of a new dataset in the chat and then sent "1", the dataset was made with the old ones.
- While a question waits for your answer, a number now always answers the question. It could carry out a decision shown again below the question.

### Updating from an earlier version

Run `git pull` in the app's folder, then start it with `start.cmd` or `sh start.sh`. Your datasets and results stay as they are.

## 0.7.6.3 - 2026-12-24

### Changed

- In a chat, only the newest thing waits for you. When the AI asks a new question, the decisions it made ready earlier in that chat and you have not decided are withdrawn. When it makes another decision ready, it keeps the earlier ones you still want (for example, when you ask for several things one after another). The chat shows what was withdrawn; ask again if you want it.

### Fixed

- Sending just a number, such as "1", could carry out a decision that had been waiting since before the question you were answering. The number now chooses from the newest thing waiting in the chat.
- A chat that could not be loaded looked like an empty chat. It now says so, with a Reload button.
- A question in a deleted chat was still counted as waiting for you.
- Text you had begun to write in one chat also appeared in other chats with the same AI. Each chat now keeps its own.
- Long titles in the list of waiting decisions made the chat scroll sideways.

### Updating from an earlier version

Run `git pull` in the app's folder, then start it with `start.cmd` or `sh start.sh`. Your datasets and results stay as they are.

## 0.7.6.2 - 2026-12-22

### Changed

- A dataset's three screens (Plan, Annotate with AI, Use for training or not) and the library's three (Take in, Delete, Write out) are now side by side in a row at the top, each with an icon and its name; a dataset's also show the number of decisions waiting there. Before, they were in a drop-down list, so the others and what waited on them were seen only by opening it. The screens themselves are the same.
- A long dataset name stays on one line, and the whole name shows when you point at it.

The demo video still shows the drop-down list.

### Fixed

- In the library and in an opened image, the left part of the eye icon's menu could be cut off, hiding some of its settings.

### Updating from an earlier version

Run `git pull` in the app's folder, then start it with `start.cmd` or `sh start.sh`. Your datasets and results stay as they are.

## 0.7.6.1 - 2026-12-22

### Fixed

- With Codex CLI 0.178.0 or later, annotating with a GPT model failed on every image with "CLI returned a forbidden action". That version began to report a step the app did not know. The app now lets that one step by, and still stops the AI at anything other than its own tools.

### Added

- Claude Opus 5.6 and Claude Sonnet 5.6. They need Claude Code 2.1.354 or later (`claude update`). Opus 5.5 and Sonnet 5.5 stay in the list, and the app still starts with Opus 5.5.
- The price of GPT-6.3 Astra (OpenAI's Standard rates on 2026-12-22), so its cost shows and a run's cost limit works.
- [Choosing a model](docs/models.md): which model to pick for outlines, from a test on 2026-11-18, with a tip for Claude Opus 5.5 (ask it in the plan to zoom in on each object). The README links it from its top row and from step 1 of installing.
- The README's Good to know lists the models you can choose, and what happens with a model the app has no price for.

### Updating from 0.7.6.0 or 0.7.5.9

Run `git pull` in the app's folder, then start it with `start.cmd` or `sh start.sh`. Your datasets and results stay as they are.

## 0.7.6.0 - 2026-11-18

### Added

- Prices for GPT-6.2 Astra and GPT-6.2 Sol (OpenAI's Standard rates on 2026-11-18). Codex CLI already offered them, but their cost showed as unknown and a run's cost limit did not stop them. Both work now.

### Removed

- The tools that built zip packages. The app is given only through this repository.

### Updating from 0.7.5.9

Run `git pull` in the app's folder, then start it with `start.cmd` or `sh start.sh`. Your datasets and results stay as they are.

## 0.7.5.9 - 2026-11-12

The first public release.
