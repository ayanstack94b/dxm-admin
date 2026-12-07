import sharp from "sharp";

const source = "public/icons/dxm-icon.png";

const icons = [
  { name: "icon-192.png", size: 192 },
  { name: "icon-512.png", size: 512 },
  { name: "apple-icon.png", size: 180 },
];

for (const icon of icons) {
  await sharp(source)
    .resize(icon.size, icon.size, { fit: "cover" })
    .png()
    .toFile(`public/icons/${icon.name}`);

  console.log(`Created ${icon.name}`);
}
