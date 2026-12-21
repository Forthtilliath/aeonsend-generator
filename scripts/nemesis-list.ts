// Liste des Némésis pour scripts/nemesis-art.ps1 : id (nom du fichier image)
// et titre de la page du wiki anglais (nom anglais). Lue dans les données de
// l'app, elle ne se désynchronise pas quand une Némésis est ajoutée ou renommée.
import { allNemeses } from "../src/data/catalog";

const list = Object.values(allNemeses)
	.flat()
	.map(({ id, name, nameEn }) => ({ id, title: nameEn ?? name }));

console.log(JSON.stringify(list));
