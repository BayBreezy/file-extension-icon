# File Extension Icon CLI

Interactive and scriptable CLI for browsing and exporting file and folder icons.

## Features

- 🎨 **Two icon themes**: Material Icon Theme & VSCode Icons
- 🔍 **Enter or browse**: Type any file/folder name or path, or autocomplete over every known name
- 🧾 **Output formats**: base64 data URI, URL-encoded data URI or raw SVG
- 📋 **Multiple outputs**: Display, copy to clipboard, or save to file (`.svg` or `.txt`)
- 🤖 **Scriptable**: `--print` and `--json` write to stdout without prompts
- 🎭 **Beautiful UI**: Powered by Clack prompts with colorful output

## Usage

### Interactive Mode

```bash
# Run the CLI interactively
file-icon

# Or use npx if not installed globally
npx @baybreezy/file-extension-icon
```

The CLI will guide you through:

1. **Theme selection**: Choose between Material or VSCode icons
2. **Type selection**: File or folder icons
3. **Icon selection**: Enter a name, or browse and filter every known name
4. **Folder variant**: Closed or open (folders only)
5. **Output options**: Display, copy, save to file, or all
6. **Format**: base64 data URI, URL-encoded data URI, or raw SVG

Flags you pass skip the matching prompts.

### Command Line Flags

```bash
# Quick mode with all options
file-icon --theme material --type file --name "index.js" --copy

# Save to a specific file (a .svg path saves raw SVG)
file-icon -t vscode -y folder -n components -o my-icon.txt
file-icon -t vscode -y folder -n components --open -o components-open.svg

# Available flags:
#   -t, --theme <theme>     Icon theme (material|vscode)
#   -y, --type <type>       Icon type (file|folder)
#   -n, --name <name>       File or folder name (or path)
#   -o, --output <file>     Output file path (.svg files are saved as raw SVG)
#   -c, --copy              Copy to clipboard
#   -f, --format <format>   Output format (base64|utf8|svg), default base64
#   --open                  Use the open folder icon
#   -p, --print             Print only the icon to stdout (no prompts), for piping
#   --json                  Print the icon and match details as JSON (no prompts)
#   -V, --version           Output version number
#   -h, --help              Display help
```

### Scripting

`--print` and `--json` never prompt. They need `--name`; the theme defaults to `material` and the type to `file`. Errors go to stderr with exit code 2 for invalid flags.

```bash
# Print a data URI
file-icon -n package.json -p

# Raw SVG into a file via the shell
file-icon -n Dockerfile -p -f svg > docker.svg

# JSON with match details
file-icon -t vscode -n app.component.ts --json
# {
#   "theme": "vscode",
#   "type": "file",
#   "name": "app.component.ts",
#   "iconName": "ng_component_ts2",
#   "matchedBy": "extension",
#   "matchedKey": "component.ts",
#   "format": "base64",
#   "data": "data:image/svg+xml;base64,..."
# }

# Export several icons
for f in index.ts package.json README.md; do
  file-icon -n "$f" -p -f svg > "icons/$f.svg"
done
```

## Examples

### Enter a File Name

```bash
$ file-icon

┌  File Extension Icon CLI
│
◆  Which icon theme do you want to use?
│  ● Material Icon Theme (Modern, colorful icons)
│  ○ VSCode Icons
└

◆  What type of icon do you need?
│  ● File Icon (For file extensions)
│  ○ Folder Icon
└

◆  How would you like to find your icon?
│  ● Enter a name (Any file name or path)
│  ○ Browse known names
└

◆  Enter file name:
│  index.js
└

◆  What would you like to do with the icon?
│  ○ Display in terminal
│  ○ Copy to clipboard
│  ○ Save to file
│  ● All of the above
└

◆  Which format?
│  ○ Data URI (base64)
│  ○ Data URI (URL-encoded)
│  ● Raw SVG
└

◇  Icon generated successfully!

Icon Details:
──────────────────────────────────────────────────
Theme: material
Type: file
Name: index.js
Icon: javascript (matched extension "js")
Format: svg
Size: 0.58 KB
──────────────────────────────────────────────────

✓ Copied to clipboard!
✓ Saved to index-js-icon.svg

└  Done! Happy coding! 🚀
```

### Quick Export with Flags

```bash
# Export TypeScript icon to file
file-icon -t material -y file -n "app.ts" -o typescript.txt

# Copy React component icon to clipboard
file-icon --theme vscode --type file --name "App.tsx" --copy

# Get a folder icon
file-icon -t material -y folder -n "components"
```

## Output Formats

| `--format`       | Output                          | Use it for                            |
| ---------------- | ------------------------------- | ------------------------------------- |
| `base64` default | `data:image/svg+xml;base64,...` | `<img src>`, CSS `url()`, anywhere    |
| `utf8`           | `data:image/svg+xml,%3Csvg ...` | Same places, ~23% smaller than base64 |
| `svg`            | `<svg ...>...</svg>`            | `.svg` files, inline SVG              |

```html
<img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz..." alt="icon" width="24" height="24" />
```

## Tips

1. **Clipboard support**: The CLI automatically copies to your system clipboard when you select that option
2. **File names**: You can use:
   - Full filenames: `package.json`, `Dockerfile`, `.gitignore`
   - Extensions: `ts`, `js`, `py`, `md`
   - Complex names: `app.component.ts`, `test.spec.js`
   - Paths: `src/app/main.ts`
3. **Browse mode**: Start typing to filter the full list of known names
4. **Batch export**: Use `--print` in a shell loop (see [Scripting](#scripting))

## Development

To run the CLI from a local checkout:

```bash
npm run build
node dist/cli/index.cjs
```

## License

MIT © [Behon Baker](https://behonbaker.com)
