const fs = require("fs");
const path = require("path");


 exports.saveBase64File = (base64String, folder, keyName) => {
  try {
    if (!base64String || !base64String.startsWith("data:")) {
      console.log("❌ Invalid Base64");
      return null;
    }

    const uploadDir = path.join(__dirname, "..", "assets", "Images", folder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const ext = base64String.substring(
      base64String.indexOf("/") + 1,
      base64String.indexOf(";")
    );

    const filename = `${keyName}_${Date.now()}.${ext}`;
    const filepath = path.join(uploadDir, filename);

    const base64Data = base64String.split(",")[1];

    fs.writeFileSync(filepath, Buffer.from(base64Data, "base64"));

    return `assets/Images/${folder}/${filename}`;
  } catch (e) {
    console.log("Base64 Save Error:", e);
    return null;
  }
};