const json1Textarea = document.getElementById("json1Textarea");
const json2Textarea = document.getElementById("json2Textarea");
const json1File = document.getElementById("json1File");
const json2File = document.getElementById("json2File");
const compareBtn = document.getElementById("compareBtn");
const resultsDiv = document.getElementById("results");
const removeFile1Btn = document.getElementById("removeFile1Btn");
const removeFile2Btn = document.getElementById("removeFile2Btn");

compareBtn.addEventListener("click", async () => {
  resultsDiv.innerHTML = "";

  let json1Text, json2Text;

  try {
    if (json1File.files.length > 0) {
      json1Text = await readFile(json1File.files[0]);
      
    } else {
      json1Text = json1Textarea.value;
      json1Text.disable = false;
    }

    if (json2File.files.length > 0) {
      json2Text = await readFile(json2File.files[0]);
    } else {
      json2Text = json2Textarea.value;
    }
  } catch (error) {
    displayError(`An error occurred while reading a file: ${error.message}`);
    return;
  }

  let obj1, obj2;

  try {
    obj1 = JSON.parse(json1Text);
  } catch (error) {
    displayError("Error in JSON 1: Invalid JSON syntax.");
    return;
  }

  try {
    obj2 = JSON.parse(json2Text);
  } catch (error) {
    displayError("Error in JSON 2: Invalid JSON syntax.");
    return;
  }

  const differences = findDifferences(obj1, obj2);

  if (differences.length === 0) {
    resultsDiv.innerHTML =
      '<p class="text-center" style="color: var(--green-color); font-weight: bold;">No differences found. The JSON objects are identical!</p>';
  } else {
    displayDifferences(differences);
  }
});

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target.result);
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
}

json1File.addEventListener("change", () => {
  console.log(json1File.files);
  $(".file-upload").eq(0).hide();
  $(".file-uploaded").eq(0).show();
  removeFile1Btn.style.display = "block";
  
  json1Textarea.disabled = true;
  const readers = new FileReader();
  readers.onload = function () {
    console.log(readers.result);
  };
  readers.readAsText(json1File.files[0]);
});

json2File.addEventListener("change", () => {
  console.log(json1File.files);
  $(".file-upload").eq(1).hide();
  $(".file-uploaded").eq(1).show(); 
  removeFile2Btn.style.display = "block";

  json2Textarea.disabled = true;
  const readers = new FileReader();
  readers.onload = function () {
    console.log(readers.result);
  };
  readers.readAsText(json1File.files[0]);
});


removeFile1Btn.addEventListener("click", () => {
  json1File.value = "";
  $(".file-upload").eq(0).show(); 
  $(".file-uploaded").eq(0).hide();
  json1Textarea.disabled = false;
  removeFile1Btn.style.display = "none";
});

removeFile2Btn.addEventListener("click", () => {
  json2File.value = "";  
  $(".file-upload").eq(1).show();
  $(".file-uploaded").eq(1).hide();
  json2Textarea.disabled = false;
  removeFile2Btn.style.display = "none";
});

function displayError(message) {
  resultsDiv.innerHTML = `<p class="error-message">${message}</p>`;
}

function findDifferences(obj1, obj2, path = "") {
  const differences = [];

  // A helper function to check if a value is an object (but not null or an array).
  const isObject = (val) =>
    val && typeof val === "object" && !Array.isArray(val);

  // A helper function to check if a value is an array.
  const isArray = (val) => Array.isArray(val);

  //
  // First, find keys that are in obj1 but not in obj2 (removals or changes).
  //
  for (const key in obj1) {
    const currentPath = path ? `${path}.${key}` : key;
    if (!(key in obj2)) {
      differences.push({
        path: currentPath,
        type: "removed",
        value1: obj1[key],
      });
    } else if (isObject(obj1[key]) && isObject(obj2[key])) {
      differences.push(...findDifferences(obj1[key], obj2[key], currentPath));
    } else if (isArray(obj1[key]) && isArray(obj2[key])) {
      if (obj1[key].length !== obj2[key].length) {
        differences.push({
          path: currentPath,
          type: "changed",
          value1: obj1[key],
          value2: obj2[key],
        });
      } else {
        // Compare each element of the arrays.
        for (let i = 0; i < obj1[key].length; i++) {
          const arrayItemPath = `${currentPath}[${i}]`;
          if (JSON.stringify(obj1[key][i]) !== JSON.stringify(obj2[key][i])) {
            differences.push({
              path: arrayItemPath,
              type: "changed",
              value1: obj1[key][i],
              value2: obj2[key][i],
            });
          }
        }
      }
    } else if (JSON.stringify(obj1[key]) !== JSON.stringify(obj2[key])) {
      differences.push({
        path: currentPath,
        type: "changed",
        value1: obj1[key],
        value2: obj2[key],
      });
    }
  }

  for (const key in obj2) {
    if (!(key in obj1)) {
      const currentPath = path ? `${path}.${key}` : key;
      differences.push({ path: currentPath, type: "added", value2: obj2[key] });
    }
  }

  return differences;
}

function displayDifferences(diffs) {
  resultsDiv.innerHTML =
    '<h2 style="font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem; color: black;">Differences Found:</h2>';
  const ul = document.createElement("ul");
  ul.className = "results-list";

  diffs.forEach((diff) => {
    const li = document.createElement("li");
    li.className = "results-item";
    let contentHTML = "";

    switch (diff.type) {
      case "added":
        li.classList.add("diff-added");
        contentHTML = `<h3>Added: <code>${diff.path}</code></h3>
                                       <pre>${JSON.stringify(
                                         diff.value2,
                                         null,
                                         2
                                       )}</pre>`;
        break;
      case "removed":
        li.classList.add("diff-removed");
        contentHTML = `<h3>Removed: <code>${diff.path}</code></h3>
                                       <pre>${JSON.stringify(
                                         diff.value1,
                                         null,
                                         2
                                       )}</pre>`;
        break;
      case "changed":
        li.classList.add("diff-changed");
        contentHTML = `<h3 style:"text-align: center">Changed: <code>${
          diff.path
        }</code></h3>
                                       <p>
                                           <span class="old-val">From: ${JSON.stringify(
                                             diff.value1,
                                             null,
                                             2
                                           )}</span>
                                           <br>
                                           <span class="new-val">To: ${JSON.stringify(
                                             diff.value2,
                                             null,
                                             2
                                           )}</span>
                                       </p>`;
        break;
    }

    li.innerHTML = contentHTML;
    ul.appendChild(li);
  });

  resultsDiv.appendChild(ul);
}
