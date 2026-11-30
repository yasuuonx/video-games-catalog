import { createCatalogClickHandler, updateFavoritesCounter } from './actions.js';
import { renderCatalog } from './catalog.js';
import { GAMES } from './data.js';
import { requireElement } from './dom.js';

const gamesList = requireElement('#games-list');
const cardTemplate = requireElement('#game-card-template');
const favoritesCounter = requireElement('#favorites-counter');

renderCatalog(GAMES, gamesList, cardTemplate, window.location.href);
updateFavoritesCounter(gamesList, favoritesCounter);

gamesList.addEventListener(
  'click',
  createCatalogClickHandler(gamesList, favoritesCounter)
);