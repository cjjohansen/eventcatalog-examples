/** @type {import('@eventcatalog/core/bin/eventcatalog.config').Config} */
export default {
  title: 'EventCatalog - Provider/Client Role Example',
  tagline:
    'Demonstration of x-eventcatalog-role attribute using a logistics domain example. This catalog shows how providers own message documentation while clients reference it, avoiding duplication.',
  organizationName: 'Galaxi Logistics',
  homepageLink: 'https://example.com',
  editUrl: 'https://github.com/example/event-catalog',
  repository: {
    url: 'https://github.com/example/event-catalog',
    label: 'GitHub',
  },
  socialLinks: [],
  // By default set to false, add true to get urls ending in /
  trailingSlash: false,
  // Change to make the base url of the site different, by default https://{website}.com/docs,
  // changing to /company would be https://{website}.com/company/docs,
  base: '/',
  // Customize the logo, add your logo to public/ folder
  logo: {
    alt: 'EventCatalog Logo',
    src: '/logo.png',
    text: 'EventCatalog',
  },
  docs: {
    sidebar: {
      // TREE_VIEW will render the DOCS as a tree view and map your file system folder structure
      // LIST_VIEW will render the DOCS that look familiar to API documentation websites
      type: 'LIST_VIEW',
    },
  },
  // Enable RSS feed for your eventcatalog
  rss: {
    enabled: true,
    // number of items to include in the feed per resource (event, service, etc)
    limit: 20,
  },
  // required random generated id used by eventcatalog
  cId: '61cbea9e-1e03-42a6-9ac4-d15fd0fc8092',
  generators: [
    // Logistics - Warehouse Inventory Service (Provider Example)
    [
      '@eventcatalog/generator-asyncapi',
      {
        services: [
          {
            id: 'warehouse-inventory-service',
            path: './asyncapi-files/logistics-warehouse-inventory-service-async-api.yaml',
            owners: ['warehouse-operations-team'],
          },
        ],
        domain: {
          id: 'logistics-warehouse',
          name: 'Logistics - Warehouse Operations',
          version: '1.1.0',
          owners: ['warehouse-operations-team'],
        },
        saveParsedSpecFile: true,
        parseSchemas: true,
        parseChannels: true,
        debug: true,
      },
    ],
    // Logistics - Delivery Tracking Service (Client Example)
    [
      '@eventcatalog/generator-asyncapi',
      {
        services: [
          {
            id: 'delivery-tracking-service',
            path: './asyncapi-files/logistics-delivery-tracking-service-async-api.yaml',
            owners: ['delivery-tracking-team'],
          },
        ],
        domain: {
          id: 'logistics-delivery',
          name: 'Logistics - Delivery Tracking',
          version: '1.1.0',
          owners: ['delivery-tracking-team'],
        },
        saveParsedSpecFile: true,
        parseSchemas: true,
        parseChannels: true,
        debug: true,
      },
    ],

    // Finance - Invoice Processing Service (Client Example)
    [
      '@eventcatalog/generator-asyncapi',
      {
        services: [
          {
            id: 'invoice-processing-service',
            path: './asyncapi-files/logistics-invoice-processing-service-async-api.yaml',
            owners: ['invoice-processing-team'],
          },
        ],
        domain: {
          id: 'finance-invoicing',
          name: 'Finance - Invoice Processing',
          version: '1.1.0',
          owners: ['invoice-processing-team'],
        },
        saveParsedSpecFile: true,
        parseSchemas: true,
        parseChannels: true,
        debug: true,
      },
    ],
  ],
};
