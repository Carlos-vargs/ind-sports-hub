import categories from './categories';
import modalities from './modalities';
import types from './types';

const catalog = {
    categories: Object.assign(categories, categories),
    types: Object.assign(types, types),
    modalities: Object.assign(modalities, modalities),
};

export default catalog;
