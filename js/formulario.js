
class Formulario {

    constructor() {
        this.puntuacion = 0;
        this.dureza = "";
        this.descripcion = "";
        this.usuario = "";

        let formulario = document.querySelector("main form");

        if (formulario) {

            let boton = formulario.querySelector('button[type="submit"]');

            if (boton) {
                boton.addEventListener("click",this.analizar.bind(this));
            }
        }
    }

    analizar(evento) {

        evento.preventDefault();

        let formulario = evento.target.closest("form");

        if (!formulario.reportValidity()) {
            return;
        }

        this.puntuacion = 0;

        this.dureza = formulario.querySelector('input[name="dificultad"]').value;

        this.descripcion = formulario.querySelector('textarea[name="descripcion"]').value;

        this.usuario = formulario.querySelector('input[name="estudiante"]').value;

        let numero = formulario.querySelector('input[name="numero_etapa"]').value;

        if (numero === "12") {
            this.puntuacion++;
        }

        let fecha = formulario.querySelector('input[name="fecha_etapa"]').value;

        if (fecha === "2026-09-03") {
            this.puntuacion++;
        }

        let salida = formulario.querySelector('select[name="ciudad_salida"]').value;

        if (salida === "vera") {
            this.puntuacion++;
        }

        let llegada = formulario.querySelector('select[name="ciudad_llegada"]').value;

        if (llegada === "calar_alto") {
            this.puntuacion++;
        }

        let tipo = formulario.querySelector('input[name="tipo_etapa"]:checked');

        if (tipo && tipo.value === "montana") {
            this.puntuacion++;
        }

        let puerto = formulario.querySelector('input[name="hito_puerto"]');

        let especial = formulario.querySelector('input[name="hito_especial"]');

        let sprint = formulario.querySelector('input[name="hito_sprint"]');

        let bonificado = formulario.querySelector('input[name="hito_bonificado"]');

        let ninguno = formulario.querySelector('input[name="hito_ninguno"]');

        if (puerto.checked &&
            sprint.checked &&
            !especial.checked &&
            !bonificado.checked &&
            !ninguno.checked) {

            this.puntuacion++;
        }

        let longitud = formulario.querySelector('input[name="longitud"]').value;

        if (Math.abs(Number(longitud) - 166.6) < 0.01) {
            this.puntuacion++;
        }

        let desnivel = formulario.querySelector('input[name="desnivel"]').value;

        if (Number(desnivel) === 4568) {
            this.puntuacion++;
        }

        this.calificar(formulario);
    }

    calificar(formulario) {

        let anterior = document.getElementById("resultado-cuestionario");

        if (anterior) {
            anterior.remove();
        }

        let resultado = document.createElement("p");

        resultado.id = "resultado-cuestionario";

        resultado.textContent =
            `${this.usuario} has obtenido ${this.puntuacion} puntos, ` +
            `la dureza que has asignado a la etapa es ${this.dureza} ` +
            `y tu descripción ${this.descripcion}`;

        formulario.insertAdjacentElement("afterend",resultado);
    }
}

new Formulario();
