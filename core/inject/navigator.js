import { patchDescriptor } from '../hooks/descriptorPatch.js'

patchDescriptor(
    navigator,
    'hardwareConcurrency',
    8
)

patchDescriptor(
    navigator,
    'deviceMemory',
    8
)

patchDescriptor(
    navigator,
    'platform',
    'Win32'
)