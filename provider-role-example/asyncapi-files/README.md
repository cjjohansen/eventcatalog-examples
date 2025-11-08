# AsyncAPI Specifications — Provider/Client Role Example

This directory contains AsyncAPI specifications demonstrating the EventCatalog `x-eventcatalog-role` attribute for managing provider and client relationships in event-driven architectures.

## Purpose

This is a **test and example setup** for the EventCatalog AsyncAPI generator, specifically focused on:
- **Provider role**: Services that own and publish messages (generate full documentation)
- **Client role**: Services that consume messages (reference provider documentation instead of duplicating)

## Domain Example: Logistics

This example uses a simplified **Logistics domain** with three services:

1. **Warehouse Inventory Service** (Provider)
   - Publishes `ShipmentDispatched` events when shipments leave the warehouse
   - File: `logistics-warehouse-inventory-service-async-api.yaml`
   - Role: `provider` - owns the message schema and generates full documentation

2. **Delivery Tracking Service** (Client)
   - Consumes `ShipmentDispatched` events for real-time tracking
   - File: `logistics-delivery-tracking-service-async-api.yaml`
   - Role: `client` - references provider documentation

3. **Invoice Processing Service** (Client)
   - Consumes `ShipmentDispatched` events for automated billing
   - File: `logistics-invoice-processing-service-async-api.yaml`
   - Role: `client` - references provider documentation

## Conventions and Best Practices

- **Tagging:**
  - Each spec and channel uses tags for `domain`, `subdomain`, `service`, and `channel`
  - Tags are defined globally in the `info.tags` section and applied to relevant channels for context, filtering, and documentation

- **x-eventcatalog-role Attribute:**
  - Messages can be tagged with `x-eventcatalog-role: provider` or `x-eventcatalog-role: client`
  - **Provider**: The service owns the message and the generator creates full documentation
  - **Client**: The service consumes the message and the generator references the provider's documentation
  - This prevents duplicate documentation and maintains a single source of truth

- **Cross-Spec References:**
  - Client services reference the provider's channel and message definitions using `$ref`
  - Example:
    ```yaml
    channels:
      shipment-dispatched-events:
        $ref: './logistics-warehouse-inventory-service-async-api.yaml#/channels/shipment-dispatched-events'
    ```

## File List

- `logistics-warehouse-inventory-service-async-api.yaml` - Provider service that publishes shipment events
- `logistics-delivery-tracking-service-async-api.yaml` - Client service that consumes for tracking
- `logistics-invoice-processing-service-async-api.yaml` - Client service that consumes for billing
- `shared/` - Common schemas and server definitions

## Testing the Generator

When running the EventCatalog AsyncAPI generator on these files, you should observe:

1. **Full documentation generated** for `ShipmentDispatched` event under the Warehouse Inventory Service
2. **References only** in Delivery Tracking and Invoice Processing services pointing to the provider
3. **No duplicate** message/schema documentation in client services


## Additional AsyncAPI Guidelines

- **Spec ID:** The `id` field must be set exactly to `urn:com:galaxilogistics:logistics:{domainname}:{subdomainname}:{servicename}` (for example, `urn:com:galaxilogistics:logistics:warehouse:inventory:inventory-management`). This follows the AsyncAPI 3.0.0 specification requirement for URN format. Do not include version numbers or environment-specific details. Note: `domainname` and `subdomainname` may contain hyphens within names (e.g., `delivery-tracking`, `shipment-management`) but must be separated by colons. This strict format ensures global uniqueness and traceability across all AsyncAPI specifications.
- **Title/Description:** Focus on the business domain, not technical protocols. Use “Events” in titles, and mention platforms (e.g., SAP Commerce Cloud) only as context.
- **Message Naming:** Do not use the `Event` suffix. Use domain-specific names (e.g., `ShipmentDispatched`).
- **Headers:** Use a common header schema (e.g., `CloudEventHeaders`) unless additional headers are required.
- **Protocol:** Explicitly specify the protocol as either Kafka or AMQP. Azure Event Hub uses native AMQP (implemented by Azure SDK producer clients), but many SaaS systems support the Kafka protocol. Use the protocol that fits your integration needs.
- **Content Encoding:** Clearly state if encoding is UTF-8, Avro/binary, or includes a schema ID. Distinguish between transport and content encoding.
- **Message Type/Schema Registry:** Use reverse-DNS for message types and schema registry references. Only use `x-registry-schema` if it adds value.
- **Naming Conventions:** Use lowerCamelCase for channel/message names, reverse-DNS for namespaces, and be consistent (e.g., `shipment.dispatched` vs `ShipmentDispatched`).
- **Channel Address:** Use kebab-case (lowercase with hyphens) for channel addresses. The address should be the actual channel/topic name, not a dynamic variable. Prefer plural nouns over singular. Do not append "events" suffix. Examples: `shipment-tracking`, `deliveries`, `warehouse-inventory`, `invoice-processing`.
- **Domain Model:** Document if a model is canonical (used across domains) or domain-specific.
- **Documentation:** Ensure all events and models are well-documented for new readers. Avoid mixing multiple models in a single message unless necessary.
- **Consumers:** Document known consumers and their interests in the channel description. If possible, specify what consumers are interested in.
- **Field Naming:** Use clear, validated field names and status values (e.g., `CategoryApprovalStatus` should use values like `checked`, `approved`, `unapproved`).