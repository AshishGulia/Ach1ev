import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const dir = path.resolve(process.cwd(), 'public', 'assets', 'aistudio');

async function convertAll() {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file.match(/\.(jpeg|jpg|png)$/i)) {
      const inputPath = path.join(dir, file);
      const ext = path.extname(file);
      const baseName = path.basename(file, ext);
      const outputPath = path.join(dir, `${baseName}.webp`);

      try {
        await sharp(inputPath)
          .webp({ quality: 90 })
          .toFile(outputPath);
        console.log(`Converted: ${file} -> ${baseName}.webp`);
      } catch (err) {
        console.error(`Failed to convert ${file}:`, err);
      }
    }
  }
}

convertAll().then(() => {
  console.log('All image conversions complete.');
});
