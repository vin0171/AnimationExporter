// This plugin will open a window to prompt the user to enter a number, and
// it will then create that many rectangles on the screen.

// This file holds the main code for plugins. Code in this file has access to
// the *figma document* via the figma global object.
// You can access browser APIs in the <script> tag inside "ui.html" which has a
// full browser environment (See https://www.figma.com/plugin-docs/how-plugins-run).

// This shows the HTML page in "ui.html".
figma.showUI(__html__);
figma.ui.resize(500, 800);

figma.ui.onmessage = async (msg) => {
  if (msg.type === "export-data") {
    const selection = figma.currentPage.selection;

    if (!selection.length) {
      figma.ui.postMessage({
        type: "error",
        message: "No selection"
      });
      return;
    }

    const exportData = selection.map(node => ({
      relative_transform: node.relativeTransform,
      name: node.name,
      type: node.type,
      x: node.x,        
      y: node.y,
      height: node.height,
      width: node.width,
      animations: node.animations,
    }));

    const allSVGs = await Promise.all(
      selection.map(async (node) => {
        const svgString = await node.exportAsync({
          format: 'SVG_STRING'
        });
        

        return {
          name: node.name,
          svg: svgString
        };
      })
    );

    figma.ui.postMessage({
      type: "export-data",
      exportData,
      allSVGs
    });
  }

  if (msg.type === "cancel") {
    figma.closePlugin();
  }
};
