<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /*Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        /*Inicialización de los atributos de la clase */
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;

        try {
            $sql = $this->leerScriptSQL("crearBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            $conexion->multi_query($sql);

            while ($conexion->more_results()) {
                $conexion->next_result();
            }

            return "Base de datos creada correctamente.";

        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }

    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            $sql = $this->leerScriptSQL("borrarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            $conexion->query($sql);

            return "Base de datos borrada correctamente.";

        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;

        try {
            $sql = $this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql");
            $conexion = $this->conectarServidor();

            $conexion->multi_query($sql);

            while ($conexion->more_results()) {
                $conexion->next_result();
            }

            return "Base de datos reinicializada correctamente.";

        } catch (Exception $e) {
            return "Error al reinicializar la base de datos: " .
                   $e->getMessage();

        } finally {
            if ($conexion !== null) {
                $conexion->query("SET FOREIGN_KEY_CHECKS = 1");
                $conexion->close();
            }
        }
    }
    
    /* Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $archivo = null;
        $consulta = null;

        try {
            $conexion = $this->conectarBaseDatos();
            $sql = $this->leerScriptSQL("insertarEtapa.sql");
            $consulta = $conexion->prepare($sql);

            $archivo = fopen("etapas.csv", "r");

            if ($archivo === false) {
                throw new Exception("No se pudo abrir el fichero CSV.");
            }

            fgetcsv($archivo, 0, ";", '"', "");

            $contador = 0;

            while (($datos = fgetcsv($archivo, 0, ";", '"', "")) !== false) {
                $etapa = intval($datos[0]);
                $fecha = $datos[1];
                $salida = $datos[2];
                $llegada = $datos[3];
                $kilometros = floatval(str_replace(" km", "", $datos[4]));

                $consulta->bind_param("isssd", $etapa, $fecha,
                                  $salida, $llegada, $kilometros);

                $consulta->execute();
                $contador++;
            }

            return "Se han cargado correctamente " . $contador . " etapas.";

        } catch (Exception $e) {
            return "Error al cargar las etapas: " . $e->getMessage();

        } finally {
            if (is_resource($archivo)) {
                fclose($archivo);
            }

            if ($consulta instanceof mysqli_stmt) {
                $consulta->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        $consultaEquipo = null;
        $consultaCorredor = null;

        try {
            $conexion = $this->conectarBaseDatos();

            $sqlEquipo = $this->leerScriptSQL("insertarEquipo.sql");
            $sqlCorredor = $this->leerScriptSQL("insertarCorredor.sql");

            $consultaEquipo = $conexion->prepare($sqlEquipo);
            $consultaCorredor = $conexion->prepare($sqlCorredor);

            $contenido = file_get_contents("../js/lavuelta.json");

            if ($contenido === false) {
                throw new Exception("No se pudo leer el fichero JSON.");
            }

            $datos = json_decode($contenido, true);

            if (!isset($datos["equipos"])) {
                throw new Exception("El fichero JSON no es válido.");
            }

            $idEquipo = 0;
            $contadorCorredores = 0;

            foreach ($datos["equipos"] as $equipo) {
                $idEquipo++;

                $codigoUci = $equipo["codigo_uci"];
                $nombreEquipo = $equipo["nombre"];

                $consultaEquipo->bind_param("iss", $idEquipo,
                                        $codigoUci, $nombreEquipo);

                $consultaEquipo->execute();

                foreach ($equipo["corredores"] as $corredor) {
                    $dorsal = $corredor["dorsal"];
                    $nombre = $corredor["nombre"] . " " . $corredor["apellidos"];
                    $nacionalidad = $corredor["nacionalidad_codigo"];

                    $consultaCorredor->bind_param("issi", $dorsal,
                                                $nombre, $nacionalidad,
                                                $idEquipo);

                    $consultaCorredor->execute();

                    $contadorCorredores++;
                }
            }

            return "Se han cargado correctamente " . $idEquipo .
                   " equipos y " . $contadorCorredores . " corredores.";

        } catch (Exception $e) {
            return "Error al cargar el JSON: " . $e->getMessage();

        } finally {
            if ($consultaEquipo instanceof mysqli_stmt) {
                $consultaEquipo->close();
            }

            if ($consultaCorredor instanceof mysqli_stmt) {
                $consultaCorredor->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        $consulta = null;

        try {
            $conexion = $this->conectarBaseDatos();

            $sql = $this->leerScriptSQL("insertarAbandono.sql");
            $consulta = $conexion->prepare($sql);

            $contenido = file_get_contents("abandonos.xml");

            if ($contenido === false) {
                throw new Exception("No se pudo leer el fichero XML.");
            }

            $xml = new SimpleXMLElement($contenido);

            $contador = 0;

            foreach ($xml->etapa as $etapa) {
                $numeroEtapa = (int) $etapa["numero"];

                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono["dorsal"];
                    $motivo = (string) $abandono;

                    $consulta->bind_param("iis", $dorsal,
                                          $numeroEtapa, $motivo);

                    $consulta->execute();

                    $contador++;
                }
            }

            return "Se han cargado correctamente " . $contador .
                   " abandonos.";

        } catch (Exception $e) {
            return "Error al cargar el XML: " . $e->getMessage();

        } finally {
            if ($consulta instanceof mysqli_stmt) {
                $consulta->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }


    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            $archivo = null;
            $corredores = [];

            try {
                $archivo = fopen("etapa21.csv", "r");

                if ($archivo === false) {
                    throw new Exception("No se pudo abrir el fichero etapa21.csv.");
                }

                fgetcsv($archivo, 0, ";", '"', "");

                while (($datos = fgetcsv($archivo, 0, ";", '"', "")) !== false) {
                    $corredores[] = new Corredor(
                        $datos[0],
                        $datos[1],
                        $datos[2],
                        $datos[3],
                        $datos[4],
                        $datos[5],
                        $datos[6],
                        $datos[7]
                    );
                }

                return $corredores;

            } catch (Exception $e) {
                throw new Exception("Error al leer la etapa 21: " .
                                    $e->getMessage());

            } finally {
                if (is_resource($archivo)) {
                    fclose($archivo);
                }
            }
        }

        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);

        return $scraper->procesar();
    }
    
    /* Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        $consulta = null;

        try {
            set_time_limit(0);

            $clasificaciones = [];
            $sinDatos = [];

            for ($i = 1; $i <= $etapa; $i++) {
                $corredores = $this->descargarDatosEtapa($i);

                if (empty($corredores) || (int) $corredores[0]->dorsal === 0) {
                    $sinDatos[] = $i;
                } else {
                    $clasificaciones[$i] = $corredores;
                }
            }

            if (empty($clasificaciones)) {
                throw new Exception("No se han obtenido clasificaciones.");
            }

            $conexion = $this->conectarBaseDatos();

            $sqlVaciar = $this->leerScriptSQL("vaciarClasificacionEtapa.sql");
            $sqlInsertar = $this->leerScriptSQL("insertarClasificacionEtapa.sql");

            $consulta = $conexion->prepare($sqlInsertar);

            $conexion->query($sqlVaciar);

            $contador = 0;

            foreach ($clasificaciones as $numeroEtapa => $corredores) {
                foreach ($corredores as $corredor) {
                    $dorsal = (int) $corredor->dorsal;
                    $posicion = (int) $corredor->puesto;

                    $tiempo = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);

                    $consulta->bind_param("iiiiii", $numeroEtapa,
                                          $dorsal, $posicion, $tiempo,
                                          $bonificacion, $penalizacion);

                    $consulta->execute();

                    $contador++;
                }
            }

            $mensaje = "Se han cargado " . $contador .
                       " clasificaciones hasta la etapa " . $etapa . ".";

            if (!empty($sinDatos)) {
                $mensaje .= " Etapas sin datos: " . implode(", ", $sinDatos) . ".";
            }

            return $mensaje;

        } catch (Exception $e) {
            return "Error al obtener las clasificaciones: " . $e->getMessage();

        } finally {
            if ($consulta instanceof mysqli_stmt) {
                $consulta->close();
            }

            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;

        try {
            $conexion = $this->conectarBaseDatos();

            $sql = $this->leerScriptSQL("consultarUltimaEtapa.sql");
            $resultado = $conexion->query($sql);
            $fila = $resultado->fetch_assoc();

            $etapaActual = (int) $fila["ultima"];

            if ($etapaActual === 0) {
                return [
                    "etapaActual" => 0,
                    "infoEtapa" => "",
                    "etapa" => [],
                    "general" => [],
                    "equipos" => []
                ];
            }

            return [
                "etapaActual" => $etapaActual,
                "infoEtapa" => $this->obtenerInfoEtapa($conexion, $etapaActual),
                "etapa" => $this->obtenerClasificacionEtapaIndividual($conexion, $etapaActual),
                "general" => $this->obtenerClasificacionGeneral($conexion, $etapaActual),
                "equipos" => $this->obtenerClasificacionEquipos($conexion, $etapaActual)
            ];

        } catch (Exception $e) {
            throw new Exception("Error al obtener las clasificaciones: " .
                                $e->getMessage());

        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $sql = $this->leerScriptSQL("consultarInfoEtapa.sql");

        $consulta = $conexion->prepare($sql);
        $consulta->bind_param("i", $etapa);
        $consulta->execute();

        $resultado = $consulta->get_result();
        $fila = $resultado->fetch_assoc();

        $consulta->close();

        if ($fila === null) {
            return "";
        }

        $fecha = date("d/m/Y", strtotime($fila["fecha"]));

        return $fila["salida"] . " > " . $fila["llegada"] . " - " . $fecha;
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {

    $sql = $this->leerScriptSQL("consultarClasificacionEtapa.sql");

        $consulta = $conexion->prepare($sql);
        $consulta->bind_param("i", $etapa);
        $consulta->execute();

        $resultado = $consulta->get_result();

        $clasificacion = [];

        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = $fila;
        }

        $consulta->close();

        return $clasificacion;
        
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $sql = $this->leerScriptSQL("consultarClasificacionGeneral.sql");

        $consulta = $conexion->prepare($sql);
        $consulta->bind_param("ii", $hastaEtapa, $hastaEtapa);
        $consulta->execute();

        $resultado = $consulta->get_result();

        $clasificacion = [];
        $posicion = 1;

        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                "posicion" => $posicion,
                "dorsal" => $fila["dorsal"],
                "ciclista" => $fila["ciclista"],
                "nacionalidad" => $fila["nacionalidad"],
                "equipo" => $fila["equipo"],
                "tiempo" => $fila["tiempo_total"]
            ];

            $posicion++;
        }

        $consulta->close();

        return $clasificacion;
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $sql = $this->leerScriptSQL("consultarClasificacionEquipos.sql");

        $consulta = $conexion->prepare($sql);
        $consulta->bind_param("i", $hastaEtapa);
        $consulta->execute();

        $resultado = $consulta->get_result();

        $tiempos = [];
        $equipos = [];

        while ($fila = $resultado->fetch_assoc()) {
            $etapa = $fila["etapa"];
            $idEquipo = $fila["id_equipo"];

            $tiempos[$etapa][$idEquipo][] = $fila["tiempo_segundos"];

            $equipos[$idEquipo] = [
                "codigo_uci" => $fila["codigo_uci"],
                "equipo" => $fila["equipo"]
            ];
        }

        $consulta->close();

        $totales = [];

        foreach ($tiempos as $etapa) {
            foreach ($etapa as $idEquipo => $tiemposEquipo) {

                if (!isset($totales[$idEquipo])) {
                    $totales[$idEquipo] = 0;
                }

                for ($i = 0; $i < 3 && $i < count($tiemposEquipo); $i++) {
                    $totales[$idEquipo] += $tiemposEquipo[$i];
                }
            }
        }

        asort($totales);

        $clasificacion = [];
        $posicion = 1;

        foreach ($totales as $idEquipo => $segundos) {
            $horas = (int) ($segundos / 3600);
            $minutos = (int) (($segundos % 3600) / 60);
            $segundosRestantes = $segundos % 60;

            $tiempo = sprintf("%02d:%02d:%02d",
                              $horas, $minutos, $segundosRestantes);

            $clasificacion[] = [
                "posicion" => $posicion,
                "codigo_uci" => $equipos[$idEquipo]["codigo_uci"],
                "equipo" => $equipos[$idEquipo]["equipo"],
                "tiempo" => $tiempo
            ];

            $posicion++;
        }

        return $clasificacion;
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
