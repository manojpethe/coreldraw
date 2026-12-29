async function saveFileWithPicker(content, suggestedName, contentType = 'text/plain') {
  const blob = new Blob([content], { type: contentType });

  if ('showSaveFilePicker' in window) {
    try {
      const handle = await window.showSaveFilePicker({ suggestedName });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    } catch (err) {
      if (err.name === 'AbortError') return; // User canceled the dialog
    }
  }

  // Fallback for browsers without showSaveFilePicker
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedName;
  a.click();
  URL.revokeObjectURL(url);
}

async function openFile() {
  try {
    // 1. Open the file picker [0.7.1]
    const [fileHandle] = await window.showOpenFilePicker({
      types: [
        {
          description: 'Text or JSON Files',
          accept: {
            'text/plain': ['.txt'],
            'application/json': ['.json'],
          },
        },
      ],
      excludeAcceptAllOption: false,
      multiple: false, // Set to true for multiple files
    });

    // 2. Get the File object and read its contents
    const file = await fileHandle.getFile();
    const contents = await file.text();
    // console.log(file.name, contents);
    return contents;
  } catch (err) {
    // Handles user cancellation or permission errors
    console.error('File selection aborted:', err);
  }
}

async function loadFile(){
  const content = await openFile().catch((e)=>{console.log(e)});
  if(content != ""){
    objMgr.loadFile(content);
  }
}
