// On garde les fichiers actuels : Vue CLI ajoute le JavaScript au HTML.
module.exports = {
  pages: {
    index: {
      entry: "main.js",
      template: "index.html",
    },
  },
  devServer: {
    host: "127.0.0.1",
    port: 5179,
  },
};
