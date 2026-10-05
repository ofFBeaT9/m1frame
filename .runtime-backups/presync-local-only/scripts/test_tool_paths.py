"""File tools must share one path policy after removing their import cycle."""
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from tools.builtin import list_dir, read_file, write_file
from tools.extra import file_stat, grep_files, head_file


class ToolPathTests(unittest.TestCase):
    def test_all_file_surfaces_reject_protected_and_outside_paths(self):
        readers = (read_file, list_dir, file_stat, head_file,
                   lambda path: grep_files('secret', path),
                   lambda path: write_file(path, 'must not be written'))
        with tempfile.TemporaryDirectory() as directory, patch('tools.paths._ROOT', Path(directory).resolve()):
            for reader in readers:
                for path in ('.env', '.git/config', '../outside.txt', 'key.pem', 'data.txt:secret'):
                    with self.subTest(reader=reader, path=path), self.assertRaises(ValueError):
                        reader(path)

    def test_read_write_and_search_use_the_same_workspace(self):
        with tempfile.TemporaryDirectory() as directory, patch('tools.paths._ROOT', Path(directory).resolve()):
            result = write_file('nested/public.txt', 'public evidence\nsecond line')
            self.assertEqual(result['written'], 'nested/public.txt')
            self.assertEqual(read_file('nested/public.txt'), 'public evidence\nsecond line')
            self.assertEqual(head_file('nested/public.txt', 1).strip(), 'public evidence')
            self.assertTrue(file_stat('nested/public.txt')['exists'])
            self.assertIn('nested/', list_dir('.'))
            Path(directory, '.env').write_text('private secret')
            self.assertEqual(grep_files('private secret'), [])
            self.assertEqual(len(grep_files('public evidence')), 1)


if __name__ == '__main__':
    unittest.main()
