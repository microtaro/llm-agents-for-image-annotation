"""What a run's Codex CLI may say it did (inference.run_cli)."""

import asyncio
import json
import sys

import pytest
from agent_app.inference import run_cli

CLI = """
import json, pathlib, sys
sys.stdin.read()
answer = json.dumps({"status": "detected"})
usage = {"input_tokens": 1, "output_tokens": 1, "cached_input_tokens": 0}
pathlib.Path("result.json").write_text(answer)
for event in (
    {"type": "thread.started", "thread_id": "t"},
    {"type": "item.started", "item": json.loads(sys.argv[1])},
    {"type": "item.completed", "item": {"type": "agent_message", "text": answer}},
    {"type": "turn.completed", "usage": usage},
):
    print(json.dumps(event), flush=True)
"""


def ran(directory, item):
    """The run's answer and what it recorded, with a Codex CLI that did the item."""
    recorded = []

    async def record(event):
        recorded.append(event)

    async def main():
        argv = [sys.executable, "-c", CLI, json.dumps(item)]
        return await run_cli(
            directory, argv, "draw", "gpt-6.3-astra", 20, asyncio.Event(), record
        )

    return asyncio.run(main())[0], recorded


def test_code_mode_is_let_by_and_every_other_action_refused(tmp_path):
    # 2026-12-22: Codex CLI 0.178.0 began to say the JavaScript wrapper its models call the
    # app's tools in (tool_call exec), and every GPT run failed as "a forbidden action".
    answer, recorded = ran(tmp_path, {"type": "tool_call", "tool": "exec"})
    assert answer == {"status": "detected"}
    assert "tool_call" not in json.dumps(recorded)
    for item in (
        {"type": "tool_call", "tool": "local_shell"},
        {"type": "command_execution", "command": "ls"},
    ):
        with pytest.raises(ValueError, match="forbidden"):
            ran(tmp_path, item)
