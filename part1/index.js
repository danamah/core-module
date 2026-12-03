const path = require("path");
const fs = require("fs");
const os = require("os");
const EventEmitter = require("events");
const zlib = require("zlib");
const { pipeline } = require("stream");

// 1
function logCurrentPath() {
  console.log({ File: __filename, Dir: __dirname });
}

// 2
function getFileName(filePath) {
  return path.basename(filePath);
}

// 3
function buildPath(obj) {
  return path.format(obj);
}

// 4
function getExtension(filePath) {
  return path.extname(filePath);
}

// 5
function parsePath(filePath) {
  const parsed = path.parse(filePath);
  return { Name: parsed.name, Ext: parsed.ext };
}

// 6
function isAbsolutePath(filePath) {
  return path.isAbsolute(filePath);
}

// 7
function joinSegments(...segments) {
  return path.join(...segments);
}

// 8
function resolvePath(relativePath) {
  return path.resolve(relativePath);
}

// 9
function joinTwoPaths(path1, path2) {
  return path.join(path1, path2);
}

// 10
function deleteFileAsync(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) return console.log("Error:", err.message);
    console.log(`The ${path.basename(filePath)} is deleted.`);
  });
}

// 11
function createFolderSync(folderPath) {
  try {
    fs.mkdirSync(folderPath, { recursive: true });
    console.log("Success");
  } catch (err) {
    console.log("Error:", err.message);
  }
}

// 12 & 13
const myEmitter = new EventEmitter();

myEmitter.on("start", () => {
  console.log("Welcome event triggered!");
});

myEmitter.on("login", (username) => {
  console.log(`User logged in: ${username}`);
});

// 14
function readFileSyncAndLog(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    console.log(content);
  } catch (err) {
    console.log("Error:", err.message);
  }
}

// 15
function writeFileAsync(filePath, content) {
  fs.writeFile(filePath, content, (err) => {
    if (err) return console.log("Error:", err.message);
    console.log("Done writing");
  });
}

// 16
function checkExists(targetPath) {
  return fs.existsSync(targetPath);
}

// 17
function getOSInfo() {
  return { Platform: os.platform(), Arch: os.arch() };
}

// 18
function readInChunks(filePath) {
  const readStream = fs.createReadStream(filePath, {
    encoding: "utf8",
    highWaterMark: 16,
  });

  readStream.on("data", (chunk) => console.log(chunk));
  readStream.on("error", (err) => console.log("Error:", err.message));
}

// 19
function copyWithStreams(source, dest) {
  const readStream = fs.createReadStream(source);
  const writeStream = fs.createWriteStream(dest);

  readStream.pipe(writeStream);

  writeStream.on("finish", () => console.log("File copied using streams"));
  readStream.on("error", (err) => console.log("Error:", err.message));
}

// 20
function compressFile(input, output) {
  pipeline(
    fs.createReadStream(input),
    zlib.createGzip(),
    fs.createWriteStream(output),
    (err) => {
      if (err) return console.log("Error:", err.message);
      console.log("File compressed");
    }
  );
}

// ------------ testing ------------
process.chdir(__dirname);

logCurrentPath();
console.log(getFileName("/user/files/report.pdf"));
console.log(buildPath({ dir: "/folder", name: "app", ext: ".js" }));
console.log(getExtension("/docs/readme.md"));
console.log(parsePath("/home/app/main.js"));
console.log(isAbsolutePath("/home/user/file.txt"));
console.log(joinSegments("src", "components", "App.js"));
console.log(resolvePath("./index.js"));
console.log(joinTwoPaths("/folder1", "folder2/file.txt"));

fs.writeFileSync("./file.txt", "test");
deleteFileAsync("./file.txt");

createFolderSync("./newFolder");

myEmitter.emit("start");
myEmitter.emit("login", "Ahmed");

readFileSyncAndLog("./notes.txt");
writeFileAsync("./async.txt", "Async save");
console.log(checkExists("./notes.txt"));
console.log(getOSInfo());

readInChunks("./big.txt");
copyWithStreams("./source.txt", "./dest.txt");
compressFile("./data.txt", "./data.txt.gz");
