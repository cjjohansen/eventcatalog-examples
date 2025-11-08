# My Event Catalog

## Getting Started

### AsyncAPI Validation & Commands

Before working with AsyncAPI files, ensure they are valid using the AsyncAPI CLI:

```bash
# Install AsyncAPI CLI globally
npm install -g @asyncapi/cli

# Validate AsyncAPI files
asyncapi validate asyncapi-files/logistics-delivery-tracking-service-async-api.yaml
asyncapi validate asyncapi-files/logistics-invoice-processing-service-async-api.yaml
asyncapi validate asyncapi-files/logistics-warehouse-inventory-service-async-api.yaml

# Validate all AsyncAPI files in a directory
asyncapi validate asyncapi-files/*.yaml
```

### Project Commands

This project uses EventCatalog to generate documentation from AsyncAPI specifications:

```bash
# Install dependencies
npm install

# Generate event catalog from AsyncAPI files
npm run generate

# Build the static site for production
npm run build

# Start development server with hot reload
npm run dev

# Start production server (after build)
npm start
```

## The x-eventcatalog-role Problem

### Problem Statement

We are solving a critical documentation ownership problem with the `x-eventcatalog-role` extension in AsyncAPI specifications:

- **Goal**: Only one documentation copy per event/message should exist
- **Provider Ownership**: The service that produces/publishes an event should own its documentation
- **Client Reference**: Services that consume events should only reference the provider's documentation
- **Current Challenge**: The EventCatalog generator doesn't consistently check all places where `x-eventcatalog-role` can be placed

### Role Rules & Hypothesis

#### Core Rules
1. **Single Provider Rule**: Only one service can be the `provider` of a contract message/event/payload. Multiple providers = error
2. **Multiple Clients Rule**: Many services can be `client` of a contract message/event/payload
3. **Reference Support**: Generator must support references to other files and honor `x-eventcatalog-role` on references
4. **Placement Flexibility**: `x-eventcatalog-role` can be placed on:
   - Channel definition/reference
   - Operation definition/reference  
   - Message definition/reference

#### Role Inheritance Hierarchy
- **Channel Level**: All messages on a channel inherit the channel's role
- **Operation Level**: All messages in an operation inherit the operation's role
- **Message Level**: Direct assignment overrides inherited roles

#### Reference Handling Challenge
Using AsyncAPI `$ref` references might pose challenges for the generator:
- References to external files need role evaluation
- Cross-file role validation required
- Circular reference detection needed

### Example Implementation

```yaml
# Provider service (owns the message documentation)
channels:
  shipment-dispatched-events:
    messages:
      ShipmentDispatched:
        $ref: './shared/messages.yaml#/ShipmentDispatched'
        x-eventcatalog-role: provider  # This service owns the documentation

# Client service (references provider's documentation)  
operations:
  consumeShipmentDispatched:
    channel:
      $ref: './provider-service.yaml#/channels/shipment-dispatched-events'
    messages:
      - $ref: './provider-service.yaml#/channels/shipment-dispatched-events/messages/ShipmentDispatched'
        x-eventcatalog-role: client  # This service only references
```

### Testing & Validation

To test the `x-eventcatalog-role` implementation:

1. **Validate AsyncAPI Specs**: Ensure all files are valid AsyncAPI 3.0 specifications
2. **Generate Catalog**: Run `npm run generate` to process AsyncAPI files
3. **Check Documentation**: Verify only one copy of each event exists in the generated catalog
4. **Validate Roles**: Confirm providers own documentation and clients only reference
5. **Test References**: Ensure cross-file references with roles work correctly

### Current Implementation Status

This example demonstrates the `x-eventcatalog-role` pattern with:
- **logistics-warehouse-inventory-service**: Acts as `provider` for `ShipmentDispatched` events
- **logistics-delivery-tracking-service**: Acts as `client` consuming shipment events  
- **logistics-invoice-processing-service**: Acts as `client` consuming shipment events for billing

## Event Catalog Best Practices & Troubleshooting

### Critical: Version Consistency Requirements

**⚠️ IMPORTANT**: For Event Catalog domains with subdomains, **version consistency is critical** for the visualizer to work properly.

#### Version Consistency Rules

1. **Parent Domain Version**: Must match the versions referenced in its `domains` array
2. **Subdomain Versions**: Must be consistent across all references
3. **Service Versions**: Should align with their parent subdomain versions
4. **Event Versions**: Should be compatible with service versions

#### Example of Correct Version Structure

```yaml
# Parent domain
---
id: logistics-and-warehousing
name: Logistics and Warehousing
version: 1.0.0  # ✅ Must match subdomain references
domains:
  - id: shipment-tracking
    version: 1.0.0  # ✅ Must match parent domain reference
  - id: warehouse-operations
    version: 1.0.0  # ✅ Must match parent domain reference

# Subdomain
---
id: shipment-tracking
name: Shipment Tracking
version: 1.0.0  # ✅ Must match parent domain reference
services:
  - id: delivery-tracking-service
    version: 1.0.0  # ✅ Should align with subdomain version

# Service
---
id: delivery-tracking-service
version: 1.0.0  # ✅ Should align with subdomain version
sends:
  - id: ShipmentDispatched
    version: 1.0.0  # ✅ Should be compatible with service version
```

#### Common Issues & Solutions

**Problem**: Visualizer shows empty domain view
**Cause**: Version mismatch between parent domain and subdomains
**Solution**: Ensure all versions in the domain hierarchy are consistent

**Problem**: Services not appearing in visualizer
**Cause**: Version mismatch between services and their parent subdomains
**Solution**: Align service versions with their parent subdomain versions

**Problem**: Events not linking to services
**Cause**: Version mismatch between events and services
**Solution**: Ensure event versions are compatible with service versions

#### Troubleshooting Steps

1. **Check Parent Domain Version**: Verify it matches subdomain references
2. **Verify Subdomain Versions**: Ensure they match parent domain references
3. **Align Service Versions**: Update services to match their parent subdomain versions
4. **Check Event Versions**: Ensure events are compatible with service versions
5. **Test Visualizer**: Access `/visualiser/domains/{id}/{version}` with correct version

### Domain Structure Best Practices

#### Parent Domain with Subdomains

```yaml
---
id: parent-domain
name: Parent Domain
version: 1.0.0
summary: |
  Parent domain that contains related subdomains and services.
owners:
  - team-name
domains:
  - id: subdomain-1
    version: 1.0.0
  - id: subdomain-2
    version: 1.0.0
```

#### Subdomain Structure

```yaml
---
id: subdomain-name
name: Subdomain Name
version: 1.0.0
summary: |
  Clear description of subdomain purpose and responsibilities.
owners:
  - team-name
services:
  - id: service-name
    version: 1.0.0
```

#### Service Configuration

```yaml
---
id: service-name
version: 1.0.0
name: Service Name
summary: |
  Clear description of service purpose and responsibilities.
owners:
  - team-name
sends:
  - id: EventName
    version: 1.0.0
receives:
  - id: EventName
    version: 1.0.0
```

### Event Naming Conventions

- **No "Event" suffix**: Use `ShipmentDispatched` not `ShipmentDispatchedEvent`
- **Past tense**: Use `InvoiceGenerated` not `InvoiceGenerate`
- **PascalCase**: Use `ShipmentDispatched` not `shipment-dispatched`
- **Domain-specific**: Use business terminology, not generic names

### Visualizer Troubleshooting

#### Empty Visualizer

1. **Check Version Consistency**: Ensure all components use compatible versions
2. **Verify Event References**: Check that services properly reference events
3. **Check File Structure**: Ensure event folders match event IDs
4. **Refresh Browser**: Event Catalog may need time to process changes
5. **Check Console**: Look for JavaScript errors in browser console

#### Services Not Appearing

1. **Check Service Versions**: Ensure they match parent subdomain versions
2. **Verify Service References**: Check that subdomains properly list services
3. **Check File Paths**: Ensure service files are in correct locations

#### Events Not Linking

1. **Check Event IDs**: Ensure folder names match event IDs exactly
2. **Verify Service References**: Check `sends` and `receives` properties
3. **Check Event Versions**: Ensure they're compatible with service versions

## Deploy to Azure

       az staticwebapp create \
         --name <YourAppName> \
         --resource-group <YourResourceGroup> \
         --source . \
         --location <AzureRegion> \
         --app-location build



         az staticwebapp create --name logistics-evt-mgt-event-catalog --resource-group logistics-evt-mgt-event-catalog-rg-dev-004 --location West Europe --app-location . --output-location dist


https://github.com/cjjohansen/Azure-Event-Hub

az staticwebapp reconnect --name logistics-evt-mgt-event-catalog --resource-group logistics-evt-mgt-event-catalog-rg-dev-004 --source https://github.com/cjjohansen/Azure-Event-Hub --branch main --login-with-github

