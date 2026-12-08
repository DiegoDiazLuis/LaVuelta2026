
class Noticias {

    constructor() {

        this.busqueda =
            '("Vuelta a España 2026" | "La Vuelta 2026") + ("Burgos Burpellet BH" | "Burgos BH")';

        this.url = "https://api.thenewsapi.com/v1/news/all";

        this.apiKey = "rnHIf9afa71OUliZ1ybE1Jui5O0IoFkGXy5w85bR";

        this.noticias = [];

        this.seccion = document.querySelector("#noticias");

        if (this.seccion) {
            this.buscar();
        }
    }

    buscar() {

        const parametros = new URLSearchParams({
            api_token: this.apiKey,
            search: this.busqueda,
            search_fields: "title,description,keywords,main_text",
            language: "es",
            sort: "relevance_score",
            limit: "5"
        });

        fetch(`${this.url}?${parametros.toString()}`)

            .then(respuesta => {

                if (!respuesta.ok) {
                    throw new Error(
                        `Error HTTP: ${respuesta.status}`
                    );
                }

                return respuesta.json();

            })

            .then(datosJSON => {
                this.procesarInformacion(datosJSON);
            })

            .catch(error => {

                console.error(
                    "Error al obtener noticias:",
                    error
                );

                this.mostrarError(
                    "No se han podido obtener las noticias."
                );
            });
    }

    procesarInformacion(datosJSON) {

        this.noticias = datosJSON.data || [];

        this.seccion.replaceChildren();

        const titulo = document.createElement("h3");

        titulo.textContent = "Noticias";

        this.seccion.appendChild(titulo);

        if (this.noticias.length === 0) {

            const mensaje = document.createElement("p");

            mensaje.textContent =
                "No se han encontrado noticias relacionadas con La Vuelta 2026 y Burgos Burpellet BH";

            this.seccion.appendChild(mensaje);

            return;
        }

        this.noticias.forEach(noticia => {

            const articulo = document.createElement("article");

            const titular = document.createElement("h4");

            titular.textContent =
                noticia.title || "Noticia sin titular";

            const entradilla = document.createElement("p");

            entradilla.textContent =
                noticia.description ||
                noticia.snippet ||
                "No hay descripción disponible.";

            const enlace = document.createElement("a");

            enlace.href = noticia.url;
            enlace.textContent = "Leer noticia completa";
            enlace.target = "_blank";
            enlace.rel = "noopener noreferrer";

            const fuente = document.createElement("p");

            fuente.textContent =
                `Fuente: ${noticia.source || "Desconocida"}`;

            articulo.appendChild(titular);
            articulo.appendChild(entradilla);
            articulo.appendChild(fuente);
            articulo.appendChild(enlace);

            this.seccion.appendChild(articulo);

        });
    }

    mostrarError(mensaje) {

        this.seccion.replaceChildren();

        const titulo = document.createElement("h2");

        titulo.textContent = "Noticias";

        const parrafo = document.createElement("p");

        parrafo.textContent = mensaje;

        this.seccion.appendChild(titulo);
        this.seccion.appendChild(parrafo);
    }
}


const noticias = new Noticias();
