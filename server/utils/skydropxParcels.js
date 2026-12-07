const DEFAULT_PARCEL = {
  length: 20,
  width: 20,
  height: 20,
  weight: 1,
};

const roundDimCm = (val, fallback) => {
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? Math.max(1, Math.ceil(num)) : fallback;
};

const roundWeightKg = (val, fallback) => {
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? Math.max(0.1, Math.round(num * 100) / 100) : fallback;
};

/**
 * Calcula las cajas (parcels) para cotización en Skydropx a partir de productos reales en BD.
 */
export function buildSkydropxQuotationParcels(items = []) {
  const validItems = (items || []).filter((i) => i?.producto && (Number(i.cantidad) || 0) > 0);
  const totalUnits = validItems.reduce((acc, i) => acc + Math.max(1, parseInt(i.cantidad, 10) || 1), 0);
  const expandPerUnit = totalUnits <= 15;

  const parcels = [];
  const missingDimensions = [];

  for (const item of validItems) {
    const p = item.producto;
    const qty = Math.max(1, parseInt(item.cantidad, 10) || 1);

    const hasAllDims =
      Number(p.pesoKg) > 0 &&
      Number(p.largoCm) > 0 &&
      Number(p.anchoCm) > 0 &&
      Number(p.altoCm) > 0;

    if (!hasAllDims && p.nombre) {
      missingDimensions.push(p.nombre);
    }

    const length = roundDimCm(p.largoCm, DEFAULT_PARCEL.length);
    const width = roundDimCm(p.anchoCm, DEFAULT_PARCEL.width);
    const height = roundDimCm(p.altoCm, DEFAULT_PARCEL.height);
    const weight = roundWeightKg(p.pesoKg, DEFAULT_PARCEL.weight);

    if (expandPerUnit) {
      for (let u = 0; u < qty; u += 1) {
        parcels.push({
          length,
          width,
          height,
          distance_unit: "cm",
          weight,
          mass_unit: "kg",
        });
      }
    } else {
      parcels.push({
        length,
        width,
        height: Math.min(120, height * Math.min(qty, 4)),
        distance_unit: "cm",
        weight: roundWeightKg(weight * qty, DEFAULT_PARCEL.weight * qty),
        mass_unit: "kg",
      });
    }
  }

  return {
    parcels,
    missingDimensions: [...new Set(missingDimensions)],
    summary: {
      totalPackages: parcels.length,
      totalWeightKg: roundWeightKg(
        parcels.reduce((acc, pkg) => acc + Number(pkg.weight || 0), 0),
        DEFAULT_PARCEL.weight
      ),
    },
  };
}

/**
 * Construye el arreglo `packages` para crear la guía en Skydropx Pro (/api/v1/shipments/).
 */
export function buildSkydropxShipmentPackages(pedido) {
  const orderProducts = Array.isArray(pedido?.productos) ? pedido.productos : [];
  const defaultConsignment = process.env.SKYDROPX_CONSIGNMENT_NOTE;
  const defaultPackageType = process.env.SKYDROPX_PACKAGE_TYPE;

  if (orderProducts.length === 0) {
    return [
      {
        package_number: 1,
        package_protected: false,
        declared_value: Number(pedido?.total || 0),
        consignment_note: defaultConsignment,
        package_type: defaultPackageType,
        length: DEFAULT_PARCEL.length,
        width: DEFAULT_PARCEL.width,
        height: DEFAULT_PARCEL.height,
        weight: DEFAULT_PARCEL.weight,
      },
    ];
  }

  const packages = [];
  let packageNum = 1;

  for (const line of orderProducts) {
    const p = line.producto || {};
    const qty = Math.max(1, parseInt(line.cantidad, 10) || 1);
    const unitWeight = roundWeightKg(p.pesoKg, DEFAULT_PARCEL.weight);
    const length = roundDimCm(p.largoCm, DEFAULT_PARCEL.length);
    const width = roundDimCm(p.anchoCm, DEFAULT_PARCEL.width);
    const height = roundDimCm(p.altoCm, DEFAULT_PARCEL.height);

    packages.push({
      package_number: packageNum++,
      package_protected: false,
      declared_value: Math.round(Number(line.precioAlComprar || p.precio || 0) * qty * 100) / 100,
      consignment_note: p.consignmentNote || defaultConsignment,
      package_type: p.packageType || defaultPackageType,
      length,
      width,
      height: qty > 1 ? Math.min(120, height * Math.min(qty, 4)) : height,
      weight: roundWeightKg(unitWeight * qty, DEFAULT_PARCEL.weight * qty),
    });
  }

  return packages;
}
