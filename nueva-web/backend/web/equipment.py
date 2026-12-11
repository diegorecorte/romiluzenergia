"""Represented variants, outer dimensions in cm and supported AR plane."""

from typing import NamedTuple


class EquipmentView(NamedTuple):
    asset: str
    variant: str
    width: float
    height: float
    depth: float
    placement: str
    approximate: bool = False


DEYE_INVERTER = 'deye-hibrido-sg06'
DEYE_BATTERY = 'deye-se-f16-max'

# A family may span several sizes. Each 3D asset represents just the named variant.
EQUIPMENT_VIEWS = {
    'astronergy-astro-n5-585-605': EquipmentView('astronergy-astro-n5-585-605', 'ASTRO N5 · 595 Wp', 113.4, 227.8, 3, 'floor'),
    'astronergy-astro-n7-455': EquipmentView('astronergy-astro-n7-455', 'ASTRO N7 2.0 · 455 W', 113.4, 176.2, 3, 'floor'),
    'canadian-topbihiku6-620': EquipmentView('canadian-topbihiku6-620', 'CS6.2-66TB · 620 W', 113.4, 238.2, 3, 'floor'),
    'deye-hibrido-sg06': EquipmentView('deye-hibrido-sg06', 'SUN-6K-SG06LP1-EU-BM2 · 6 kW', 31, 46, 21.8, 'wall'),
    'deye-se-f16-max': EquipmentView('deye-se-f16-max', 'SE-F16 Max · 16 kWh', 46.4, 91.4, 24.45, 'wall'),
    'deye-se-g5-pro-b': EquipmentView('deye-se-g5-pro-b', 'SE-G5.1 Pro-B · 5,12 kWh', 44, 13.3, 54, 'floor'),
    'dyness-dl5-0f': EquipmentView('dyness-dl5-0f', 'DL5.0F · 5,12 kWh', 34.5, 14.6, 54.8, 'floor'),
    'dyness-powerbox-g3': EquipmentView('dyness-powerbox-g3', 'PowerBox G3 · 10,24 kWh', 71, 73, 16.5, 'wall'),
    'dyness-powerbrick-plus': EquipmentView('dyness-powerbrick-plus', 'PowerBrick Plus · 16,08 kWh', 43.5, 85, 23.5, 'floor'),
    'growatt-apx-hv': EquipmentView('growatt-apx-hv', 'APX 15.0P · 15 kWh', 69, 124, 18.5, 'floor'),
    'growatt-axe-lv': EquipmentView('growatt-axe-lv', 'AXE 20.0L · 20 kWh', 65, 58.5, 35, 'floor'),
    'growatt-hope-16': EquipmentView('growatt-hope-16', 'HOPE 16.0LM-A1', 44, 89.4, 26.5, 'floor'),
    'growatt-hope-5': EquipmentView('growatt-hope-5', 'HOPE 5.0L-B1', 44, 13.05, 48, 'floor'),
    'growatt-spe-es': EquipmentView('growatt-spe-es', 'SPE 10000 ES', 55, 46.5, 15, 'wall'),
    'growatt-spf-es': EquipmentView('growatt-spf-es', 'SPF 5000 ES', 33, 48.5, 13.5, 'wall'),
    'growatt-sph-bl-up': EquipmentView('growatt-sph-bl-up', 'SPH 6000TL BL-UP', 45.8, 56.5, 18.8, 'wall', approximate=True),
    'growatt-spm-hu': EquipmentView('growatt-spm-hu', 'SPM 6000TL-HU', 33, 58, 23.2, 'wall'),
    'growatt-thor-07as': EquipmentView('growatt-thor-07as', 'THOR 07AS-P-EW1', 22, 40.5, 9.5, 'wall'),
    'growatt-thor-11-22as': EquipmentView('growatt-thor-11-22as', 'THOR 22AS-P-EW1', 22, 40.5, 9.5, 'wall'),
    'hinaess-powergem': EquipmentView('hinaess-powergem', 'PowerGem · 5,12 kWh', 39, 62, 17, 'wall'),
    'hinaess-powergem-max': EquipmentView('hinaess-powergem-max', 'PowerGem Max · 16,076 kWh', 44.5, 90, 23.5, 'wall'),
    'hinaess-powergem-plus': EquipmentView('hinaess-powergem-plus', 'PowerGem Plus · 14,3 kWh', 47.5, 90, 23.75, 'floor'),
    'ja-solar-topcon-535': EquipmentView('ja-solar-topcon-535', 'JA Solar · 535 W', 113.4, 206.3, 3, 'floor'),
    'jinko-tiger-neo-3': EquipmentView('jinko-tiger-neo-3', 'Tiger Neo 3.0 · 66', 113.4, 238.2, 3, 'floor', approximate=True),
    'longi-hi-mo-x6': EquipmentView('longi-hi-mo-x6', 'Hi-MO X6 · LR5-54HTH', 113.4, 172.2, 3, 'floor', approximate=True),
    'luxpowertek-sna-6000-wpv': EquipmentView('luxpowertek-sna-6000-wpv', 'SNA 6000 WPV', 33, 50.5, 13.5, 'wall'),
    'orbis-viaris-uni': EquipmentView('orbis-viaris-uni', 'VIARIS UNI · 230 V', 22.4, 33.2, 10.5, 'wall'),
    'solis-s6-eh1p-plus': EquipmentView('solis-s6-eh1p-plus', 'S6-EH1P6K-L-PLUS', 33.5, 56, 25.3, 'wall'),
    'solisstorage-flexhome-l': EquipmentView('solisstorage-flexhome-l', 'FlexHome-L · 20 kWh', 80, 106.1, 28.5, 'floor'),
    'sungrow-mgrl': EquipmentView('sungrow-mgrl', 'MG8RL · 8 kW', 55.2, 44.8, 25, 'wall'),
    'sungrow-powerharbor': EquipmentView('sungrow-powerharbor', 'SMD100 · 10 kWh', 78.8, 28, 25.5, 'floor'),
    'trina-vertex-s-plus': EquipmentView('trina-vertex-s-plus', 'Vertex S+ · NEG9R.28', 113.4, 176.2, 3, 'floor', approximate=True),
    'v2c-trydan-22': EquipmentView('trydan', 'Trydan · 22 kW', 24, 33.4, 15.3, 'wall'),
    'v2c-trydan-7-4': EquipmentView('trydan', 'Trydan · 7,4 kW', 24, 33.4, 15.3, 'wall'),
    'v2c-trydan-pro-22': EquipmentView('trydan-pro', 'Trydan Pro · 22 kW', 24, 33.4, 15.3, 'wall'),
    'v2c-trydan-pro-7-4': EquipmentView('trydan-pro', 'Trydan Pro · 7,4 kW', 24, 33.4, 15.3, 'wall'),
    'victron-argofet': EquipmentView('victron-argofet', 'ArgoFET 200-2', 20, 12, 6.5, 'wall'),
    'victron-inverter-smart': EquipmentView('victron-inverter-smart', 'Inverter Smart · 24/2000', 21.9, 48.5, 12.5, 'wall'),
    'victron-lithium-ng': EquipmentView('victron-lithium-ng', 'Lithium NG · 51,2 V / 100 Ah', 64.8, 23.5, 16.2, 'floor'),
    'victron-lynx-distributor': EquipmentView('victron-lynx-distributor', 'Lynx Distributor M8', 29, 17, 8, 'wall'),
    'victron-multiplus-ii': EquipmentView('victron-multiplus-ii', 'MultiPlus-II 48/3000/35-32', 26.8, 49.9, 14.1, 'wall'),
    'victron-orion-tr-smart': EquipmentView('victron-orion-tr-smart', 'Orion-Tr Smart 12/12-30', 18.7, 13.1, 8.6, 'wall'),
    'victron-orion-xs': EquipmentView('victron-orion-xs', 'Orion XS 1400', 12.31, 13.73, 4, 'wall'),
    'victron-quattro': EquipmentView('victron-quattro', 'Quattro 48/5000/70-100/100', 32.8, 44.4, 24, 'wall'),
    'victron-smartsolar-mppt': EquipmentView('victron-smartsolar-mppt', 'SmartSolar MPPT 100/50', 18.6, 13, 7, 'wall'),
}

DEYE_LAYOUT = EquipmentView('instalacion-deye', 'Deye · 6 kW + 16 kWh', 46.4, 205, 24.45, 'wall', approximate=True)
DEYE_LAYOUT_Y = EquipmentView('instalacion-deye-y', 'Deye · 6 kW + 16 kWh', 98.5, 166, 24.45, 'wall', approximate=True)
