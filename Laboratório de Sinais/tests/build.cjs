require("./launch.cjs")(async (p) => {
  await p.goto("http://127.0.0.1:4186/tests/build.html");
  const names = await p.evaluate(async () =>
    Object.keys((await import("./build.js")).clips),
  );
  for (const name of names) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(name))
      continue;
    const saving = p.waitForEvent("download");
    await p.evaluate(
      async (name) => await (await import("./build.js")).build(name),
      name,
    );
    await (await saving).saveAs("demos/" + name + ".webm");
    console.log(name);
  }
});
