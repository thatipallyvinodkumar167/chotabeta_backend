const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

async function run() {
  try {
    const zipPath = 'd:\\Office\\chota_beta_final\\backend\\src-app.zip';
    const destPath = 'd:\\Office\\chota_beta_final\\backend\\scratch\\old_seller.controller.js';
    
    // Ensure scratch directory exists
    const scratchDir = path.dirname(destPath);
    if (!fs.existsSync(scratchDir)) {
      fs.mkdirSync(scratchDir, { recursive: true });
    }
    
    console.log("Extracting seller.controller.js from zip using PowerShell inside Node...");
    const psCommand = `Add-Type -AssemblyName System.IO.Compression.FileSystem; $zip = [System.IO.Compression.ZipFile]::OpenRead('${zipPath}'); $entry = $zip.Entries | Where-Object { $_.FullName -match 'controllers/admin/seller.controller.js' }; [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, '${destPath}', $true); $zip.Dispose();`;
    
    execSync(`powershell -Command "${psCommand.replace(/"/g, '\\"')}"`);
    console.log("Successfully extracted!");
    
    if (fs.existsSync(destPath)) {
      const content = fs.readFileSync(destPath, 'utf8');
      console.log("File length:", content.length);
    } else {
      console.log("File was not created!");
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
