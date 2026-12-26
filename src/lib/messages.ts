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
  catalog: {
    search: "Search",
    console: "Console",
    genre: "Genre",
    all: "All",
    sort: "Sort by",
    sorts: {
      title: "Title",
      "price-asc": "Price: low to high",
      "price-desc": "Price: high to low",
      "year-desc": "Newest release",
    },
    count: (count: number) => (count === 1 ? "1 game" : `${count} games`),
    clear: "Clear filters",
    empty: "No games match your search.",
    loading: "Loading games",
  },
  error: {
    title: "We couldn't load the data.",
    retry: "Try again",
  },
  game: {
    inStock: (stock: number) => `${stock} in stock`,
    soldOut: "Sold out",
  },
  validation: {
    amount: "Enter an amount, such as 300.000.",
    amountTooLarge: (max: string) => `Enter ${max} or less.`,
    titleRequired: "Enter the game title.",
    titleTooLong: "Use 100 characters or fewer for the title.",
    publisherRequired: "Enter the publisher.",
    publisherTooLong: "Use 100 characters or fewer for the publisher.",
    console: "Choose a console.",
    genre: "Choose a genre.",
    releaseYear: (min: number, max: number) => `Enter a year from ${min} to ${max}.`,
  },
};
