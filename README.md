# Markify Chrome Extension

A React + Vite Chrome Extension for saving and searching research paper URLs.

## Build Instructions

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. The built files will be in the `dist` folder.

## Loading the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right corner
3. Click "Load unpacked" button
4. Select the `dist` folder from your project directory
5. The Markify extension should now appear in your extensions list

## Development

To run in development mode:
```bash
npm run dev
```

Note: For Chrome extension development, you'll still need to load the built `dist` folder as described above.

## Project Structure

```
markify-extension/
├── public/
│   ├── manifest.json    # Chrome extension manifest
│   └── icon.png         # Extension icon
├── src/
│   ├── popup/
│   │   ├── Popup.jsx    # Main popup component
│   │   └── Popup.css    # Dark theme styling
│   ├── components/      # Future components
│   ├── storage/         # Storage utilities
│   ├── utils/           # Helper utilities
│   ├── App.jsx          # Root component
│   └── main.jsx         # Entry point
├── package.json
├── vite.config.js
└── README.md
```

## Features

- ✅ React + Vite setup with Manifest V3
- ✅ Dark theme popup interface
- ✅ Responsive design (350x450px)
- 🚧 Research paper saving (coming soon)
- 🚧 Search functionality (coming soon)
