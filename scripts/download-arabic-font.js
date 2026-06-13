/**
 * Script to download Amiri Arabic font for PDF generation
 * Run this script to download the Arabic font needed for PDF exports
 *
 * Usage: node scripts/download-arabic-font.js
 */

const https = require("https");
const fs = require("fs");
const path = require("path");

const fontUrl =
  "https://github.com/google/fonts/raw/main/ofl/amiri/Amiri-Regular.ttf";
const outputDir = path.join(__dirname, "..", "public", "fonts");
const outputPath = path.join(outputDir, "Amiri-Regular.ttf");

// Create fonts directory if it doesn't exist
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

console.log("Downloading Amiri Arabic font...");

const file = fs.createWriteStream(outputPath);

https
  .get(fontUrl, (response) => {
    if (response.statusCode === 200) {
      response.pipe(file);
      file.on("finish", () => {
        file.close();
        console.log("✅ Arabic font downloaded successfully to:", outputPath);
        console.log("The PDF export will now display Arabic text correctly.");
      });
    } else if (response.statusCode === 302 || response.statusCode === 301) {
      // Handle redirect
      https.get(response.headers.location, (redirectResponse) => {
        redirectResponse.pipe(file);
        file.on("finish", () => {
          file.close();
          console.log("✅ Arabic font downloaded successfully to:", outputPath);
          console.log("The PDF export will now display Arabic text correctly.");
        });
      });
    } else {
      console.error(
        "❌ Failed to download font. Status code:",
        response.statusCode
      );
      console.log("\n📝 Manual download instructions:");
      console.log("1. Visit: https://fonts.google.com/specimen/Amiri");
      console.log("2. Download Amiri Regular font");
      console.log("3. Place Amiri-Regular.ttf in public/fonts/ directory");
      process.exit(1);
    }
  })
  .on("error", (err) => {
    console.error("❌ Error downloading font:", err.message);
    console.log("\n📝 Manual download instructions:");
    console.log("1. Visit: https://fonts.google.com/specimen/Amiri");
    console.log("2. Download Amiri Regular font");
    console.log("3. Place Amiri-Regular.ttf in public/fonts/ directory");
    process.exit(1);
  });
