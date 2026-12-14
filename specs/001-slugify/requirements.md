---
id: "001"
title: "Slugify"
status: implemented
owner: "equipo"
created: "2026-12-13"
---

# Slugify — Requisitos

## Contexto

Necesitamos convertir títulos arbitrarios escritos por usuarios en identificadores aptos para URL (slugs), de forma predecible para que el mismo título produzca siempre el mismo slug.

## Objetivos

- Generar slugs legibles, en minúsculas y sin caracteres especiales.
- Comportamiento 100 % determinista.

## Fuera de alcance

- Garantizar unicidad de slugs (lo resuelve la capa de persistencia).
- Transliteración de alfabetos no latinos.

## Requisitos

### REQ-1: Normalización básica

CUANDO se recibe un texto, el sistema DEBE devolver el texto en minúsculas con las palabras separadas por un único guion.

**Criterios de aceptación**

- **AC-1.1** — **Given** el texto `"Hola Mundo"` **When** se aplica slugify **Then** el resultado es `"hola-mundo"`
- **AC-1.2** — **Given** un texto con espacios múltiples, tabs o guiones bajos entre palabras **When** se aplica slugify **Then** se colapsan en un único guion
- **AC-1.3** — **Given** un texto con espacios o separadores al inicio o al final **When** se aplica slugify **Then** el resultado no empieza ni termina con guion

### REQ-2: Caracteres especiales

CUANDO el texto contiene acentos o símbolos, el sistema DEBE eliminar diacríticos y descartar cualquier carácter que no sea `a-z`, `0-9` o guion.

**Criterios de aceptación**

- **AC-2.1** — **Given** el texto `"Canción Ñandú"` **When** se aplica slugify **Then** el resultado es `"cancion-nandu"`
- **AC-2.2** — **Given** el texto `"¡Precio: 100€ (oferta)!"` **When** se aplica slugify **Then** el resultado es `"precio-100-oferta"`

### REQ-3: Entradas inválidas

SI la entrada no es un string, ENTONCES el sistema DEBE lanzar un `TypeError`.

**Criterios de aceptación**

- **AC-3.1** — **Given** una entrada `null`, número u objeto **When** se aplica slugify **Then** se lanza `TypeError`
- **AC-3.2** — **Given** un string vacío o compuesto solo de símbolos **When** se aplica slugify **Then** el resultado es `""`

### REQ-4: Longitud máxima

DONDE se indique la opción `maxLength`, el sistema DEBE truncar el slug sin dejar un guion final.

**Criterios de aceptación**

- **AC-4.1** — **Given** `"uno dos tres"` y `maxLength: 7` **When** se aplica slugify **Then** el resultado es `"uno-dos"`
- **AC-4.2** — **Given** `maxLength` no entero o menor que 1 **When** se aplica slugify **Then** se lanza `RangeError`

## Requisitos no funcionales

- Sin dependencias externas.

## Preguntas abiertas

- Ninguna.
