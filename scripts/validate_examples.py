"""Validate the runnable examples in the Romanian learning materials."""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
ALGORITHMS = ROOT / '02_Introduction to Algorithms_Thomas H. Cormen/Cormen_100_lectii_website/cormen_100_lectii.json'
PANDAS = ROOT / '01_Pandas_Data_Science/Curs_Complet_Pandas_Data_Science_16_Capitole'


def validate_algorithms():
    data = json.loads(ALGORITHMS.read_text(encoding='utf-8'))
    lessons = data['lessons']
    assert len(lessons) == 100
    assert [lesson['id'] for lesson in lessons] == list(range(1, 101))
    for lesson in lessons:
        code = lesson['example']
        assert 'assert ' in code, f"Lesson {lesson['id']}: no executable checks"
        assert len(code.splitlines()) >= 5, f"Lesson {lesson['id']}: no worked example"
        compile(code, f"lesson-{lesson['id']}.py", 'exec')
        with tempfile.TemporaryDirectory() as directory:
            completed = subprocess.run(
                [sys.executable, '-I', '-c', code], cwd=directory,
                capture_output=True, text=True, timeout=10,
            )
        assert completed.returncode == 0, f"Lesson {lesson['id']}: {completed.stderr}"
        print(f"PASS algorithms {lesson['id']:03d}: {lesson['title']}")
    print('PASS: all 100 algorithm examples executed in isolated processes.')


def python_blocks(markdown):
    return re.findall(r'^```python\s*\n(.*?)^```\s*$', markdown, flags=re.M | re.S)


def validate_pandas():
    markdown = PANDAS.with_suffix('.md').read_text(encoding='utf-8')
    notebook = json.loads(PANDAS.with_suffix('.ipynb').read_text(encoding='utf-8'))
    blocks = python_blocks(markdown)
    cells = [''.join(cell['source']).rstrip() for cell in notebook['cells'] if cell['cell_type'] == 'code']
    assert [block.rstrip() for block in blocks] == cells, 'Markdown/notebook code differs'
    prose = re.sub(r'^```python\s*\n.*?^```[^\S\n]*(?:\n|$)', '', markdown, flags=re.M | re.S)
    notebook_prose = ''.join(''.join(cell['source']) for cell in notebook['cells'] if cell['cell_type'] == 'markdown')
    assert prose.split() == notebook_prose.split(), 'Markdown/notebook explanations differ'
    assert len(re.findall(r'^# Capitolul \d{2} — ', markdown, re.M)) == 16
    os.environ['MPLBACKEND'] = 'Agg'
    env = {'__name__': '__main__'}
    previous = Path.cwd()
    with tempfile.TemporaryDirectory() as directory:
        try:
            os.chdir(directory)
            for index, code in enumerate(blocks, start=1):
                stream = io.StringIO()
                with contextlib.redirect_stdout(stream):
                    exec(compile(code, f'pandas-block-{index}.py', 'exec'), env)
                print(f'PASS pandas Python block {index:03d}')
        finally:
            os.chdir(previous)
    print(f'PASS: {len(blocks)} Pandas Python blocks executed in order; notebook code synchronized.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--course', choices=['algorithms', 'pandas', 'all'], default='all')
    args = parser.parse_args()
    if args.course in ('algorithms', 'all'):
        validate_algorithms()
    if args.course in ('pandas', 'all'):
        validate_pandas()
