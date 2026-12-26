// Every text shown to users lives here, so another language can be added later.
export const messages = {
  appName: "Game Shelf",
  appDescription: "Browse, buy, and sell games for your favorite consoles.",
  nav: {
    label: "Main",
    catalog: "Catalog",
    sell: "Sell a Game",
    history: "History",
  },
  preview: {
    note: "The full catalog is on its way. Here are a few games from the shelf.",
    samplesTitle: "Button and message samples",
    buy: "Buy",
    error: "You need Rp50.000 more.",
  },
  game: {
    inStock: (stock: number) => `${stock} in stock`,
    soldOut: "Sold out",
  },
};
