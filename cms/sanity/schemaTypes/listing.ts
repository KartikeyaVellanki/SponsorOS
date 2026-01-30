export default {
  name: 'listing',
  title: 'Listing',
  type: 'document',
  fields: [
    { name: 'title', type: 'string' },
    { name: 'description', type: 'text' },
    { name: 'category', type: 'string' },
    { name: 'price', type: 'number' },
    { name: 'geo', type: 'array', of: [{ type: 'string' }] },
    {
      name: 'assets',
      type: 'array',
      of: [{ type: 'reference', to: [{ type: 'asset' }] }],
    },
  ],
};
