
class Buscador {

    constructor() {

        let buscador = document.querySelector("search");

        if (buscador) {

            this.imagen = buscador.querySelector("label img");
            this.input = buscador.querySelector('input[type="search"]');

            if (this.imagen && this.input) {

                this.imagen.addEventListener("click",this.buscar.bind(this));

                this.input.addEventListener("keypress", (evento) => {

                    if (evento.key === "Enter") {
                        evento.preventDefault();
                        this.buscar();
                    }

                });
            }
        }
    }

    buscar() {

        this.limpiar_busqueda();

        let resultados = [];

        let texto_buscar = this.input.value.trim();

        if (texto_buscar !== "") {

            let textoSeguro = texto_buscar.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            let regexp = new RegExp(textoSeguro, "gi");

            let arbol = document.createTreeWalker(document.querySelector("body"),NodeFilter.SHOW_TEXT);

            let nodo = arbol.nextNode();

            while (nodo) {

                let padre = nodo.parentElement;

                if (padre && !padre.closest("script, style, noscript, textarea")) {

                    regexp.lastIndex = 0;

                    if (regexp.test(nodo.textContent)) {
                        resultados.push(nodo);
                    }
                }

                nodo = arbol.nextNode();
            }

            resultados.forEach(nodo => {

                const partes = nodo.textContent.split(
                    new RegExp(`(${textoSeguro})`, "gi")
                );

                nodo.replaceWith(...partes.map((parte, indice) => {

                    if (indice % 2 === 0) {
                        return document.createTextNode(parte);
                    }

                    const marca = document.createElement("mark");

                    marca.textContent = parte;

                    return marca;

                }));

            });
        }
    }

    limpiar_busqueda() {

        let marcas = document.querySelectorAll("mark");

        marcas.forEach(marca => {

            let texto = document.createTextNode(marca.textContent);

            marca.replaceWith(texto);

        });

        document.querySelector("body").normalize();
    }
}

const buscadorWeb = new Buscador();
