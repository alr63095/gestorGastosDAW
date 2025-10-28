// Variables globales
let presupuesto = 0,
    gastos = [],
    idGasto = 0;


function actualizarPresupuesto(pres) {
    if (pres >= 0) {
        presupuesto = pres;
        return pres;
    } else {
        return -1;
    }
}

function mostrarPresupuesto() {
    return `Tu presupuesto actual es de ${presupuesto} €`;
}

function CrearGasto(descripcion, valor, fecha, ...etiquetas) {

    // Métodos

    this.mostrarGasto = function() {
        return `Gasto correspondiente a ${this.descripcion} con valor ${this.valor} €`;
    }

    this.actualizarDescripcion = function(desc) {
        this.descripcion = desc;
    }

    this.actualizarValor = function(valor) {
        this.valor = (valor >=0) ? valor : this.valor;
    }

    this.mostrarGastoCompleto = function() {
        let texto = `Gasto correspondiente a ${this.descripcion } con valor ${this.valor} €.
Fecha: ${new Date(this.fecha).toLocaleString()}
Etiquetas:\n`

        for (let e of this.etiquetas) {
            texto += `- ${e}\n`
        }
        return texto;

    };

    this.actualizarFecha = function(fecha) {
        let f = Date.parse(fecha);
        if (f) {
            this.fecha = f;
        }
    }

    this.anyadirEtiquetas = function(...etqs) {
        for (let e of etqs) {
	    if (this.etiquetas.indexOf(e) == -1) {
		this.etiquetas.push(e);
	    }
        }
    }

    this.borrarEtiquetas = function(...etqs) {
        let newetiquetas = [];

        for (let e of this.etiquetas) {
	    if (etqs.indexOf(e) == -1) {
                newetiquetas.push(e);
	    }
        }

        this.etiquetas = newetiquetas;
    }

    // Función para obtener período de agrupación
    this.obtenerPeriodoAgrupacion = function(periodo) {
        var f = new Date(this.fecha);
        if (!periodo || (periodo == "mes")) {
            return f.toISOString().substr(0,7);
        }
        if (!periodo || (periodo == "anyo")) {
            return f.toISOString().substr(0,4);
        }
        if (!periodo || (periodo == "dia")) {
            return f.toISOString().substr(0,10);
        }
        return f.toISOString().substr(0,7);
    }

    // Propiedades
    this.descripcion = descripcion;
    this.valor = (valor >=0) ? valor : 0;
    let f = Date.parse(fecha);
    if (f) {
        this.fecha = f;
    } else {
        this.fecha = Date.parse(new Date());
    }

    this.etiquetas = [];
    this.anyadirEtiquetas(...etiquetas);
}

function listarGastos() {
    return gastos;
}

function anyadirGasto(gasto) {
    gasto.id = idGasto++;
    gastos.push(gasto);
}

function borrarGasto(idGasto) {
    let gasto = null;
    for (let g of gastos) {
	if (g.id == idGasto) {
	    gasto = g;
	}
    }
    if (gasto) {
        let posGasto = gastos.indexOf(gasto);
        gastos.splice(posGasto, 1);
    }
}

function calcularTotalGastos() {
    let total = 0;
    for (let g of gastos) {
        total += g.valor;
    }
    return total;
}

function calcularBalance() {
    return presupuesto - calcularTotalGastos();
}

function filtrarGastos(dat) {
    return gastos.filter(function(d) {
        var resul = true;
        if (dat.fechaDesde) {
            var f = Date.parse(dat.fechaDesde);
            resul = resul && (d.fecha >= f);
        }
        if (dat.fechaHasta) {
            var f = Date.parse(dat.fechaHasta);
            resul = resul && (d.fecha <= f);
        }
        if (dat.valorMinimo) {
            resul = resul && (d.valor >= dat.valorMinimo);
        }
        if (dat.valorMaximo) {
            resul = resul && (d.valor <= dat.valorMaximo);
        }
        if (dat.descripcionContiene) {
            resul = resul && (d.descripcion.indexOf(dat.descripcionContiene) > -1);
        }
        if (dat.etiquetasTiene) {
            let etiSi = false;
            for (let e of dat.etiquetasTiene) {
                if (d.etiquetas.indexOf(e) > -1) {
                    etiSi = true;
                }
            }
            resul = resul && etiSi;
        }

        return resul;
    })

}

function agruparGastos(periodo, etiquetas, fechaDesde, fechaHasta) {
    let gastos_fil = filtrarGastos({etiquetasTiene: etiquetas, fechaDesde: fechaDesde, fechaHasta: fechaHasta});

    // Función 'reduce'. Valor inicial del acumulador: objeto vacío
    // El acumulador será el objeto que pide el enunciado
    return gastos_fil.reduce(function(acc, gasto) {

	// Obtenemos período de agrupación del gasto
        let per = gasto.obtenerPeriodoAgrupacion(periodo);

	// Comprobamos si existe en el acumulador una entrada para el período de agrupación actual
	if (acc[per]) {
	    // Si existe, le sumamos el valor del gasto actual
	    acc[per] = acc[per] + gasto.valor;
	} else {
	    // Si no existe, la creamos con el valor del gasto actual
	    acc[per] = gasto.valor;
	}
	// Devolvemos el acumulador
        return acc;
    }, {})

}

export   {
    mostrarPresupuesto,
    actualizarPresupuesto,
    CrearGasto,
    listarGastos,
    anyadirGasto,
    borrarGasto,
    calcularTotalGastos,
    calcularBalance,
    filtrarGastos,
    agruparGastos
}
