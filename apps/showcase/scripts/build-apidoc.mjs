import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as TypeDoc from 'typedoc'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '../../../')
const outputPath = path.resolve(rootDir, 'apps/showcase/doc/common/apidoc')

const staticMessages = {
  methods: 'Defines methods that can be accessed by the component\'s reference.',
  emits: 'Defines emit that determine the behavior of the component based on a given condition or report the actions that the component takes.',
  slots: 'Defines the slots used by the component.',
  functions: 'Defines the custom functions used by the module.',
  events: 'Defines the custom events used by the component\'s emit.',
  interfaces: 'Defines the custom interfaces used by the module.',
  types: 'Defines the custom types used by the module.',
  tokens: 'Define design tokens used by the component.',
}

async function getTypeDoc(typeDocOptions) {
  // typedoc 0.28: Application.bootstrap is static + async (manual construction is forbidden);
  // the default readers (TypeDocReader, PackageJsonReader, TSConfigReader) load
  // tsconfig.json automatically, so the manual TSConfigReader registration is gone.
  const app = await TypeDoc.Application.bootstrap({
    // typedoc options here
    entryPointStrategy: 'expand',
    hideGenerator: true,
    excludeExternals: false,
    includeVersion: true,
    searchInComments: true,
    disableSources: true,
    logLevel: 'Error',
    sort: ['source-order'],
    // pinned for parity with the 0.23 baseline — defaults flipped in typedoc 0.26 / 0.25
    excludePrivate: false,
    categorizeByGroup: true,
    // TS 6.0 flags the app tsconfig's legacy target=ES5 / moduleResolution=node10 as
    // TS5107 errors, which block convert() through getPreEmitDiagnostics; silence them
    // via typedoc's compilerOptions override instead of editing the shared app tsconfig.
    compilerOptions: { ignoreDeprecations: '6.0' },
    // The generator runs against its own tsconfig, NOT the IDE-facing
    // tsconfig.json: typedoc documents only entry files that are members of
    // the tsconfig program, and 6fa1f1fde moved the IDE config off the
    // package-d.ts include that put every component style/forms d.ts in the
    // program (dropping 156 module entries from regenerated runs — see
    // tsconfig.apidoc.json). Pointing the generator at the dedicated config
    // keeps the apidoc surface intact without re-widening the IDE project.
    tsconfig: path.resolve(__dirname, '../tsconfig.apidoc.json'),
    // The dts-retirement campaign adds sibling PascalCase `.ts` types modules
    // (Badge.ts, DataTable.ts, ...) that are the generator's source of truth; the
    // published surface remains the generated `.d.ts`. Documenting both files into
    // the same module duplicate-declares every type, so exclude the `.ts` sources
    // from docs — `[!d]` keeps `.d.ts` matched out of the pattern (a bare
    // `[A-Z]*.ts` would also match `X.d.ts`). `passthrough/index.ts` is the
    // same kind of types source but lowercase, so the PascalCase pattern
    // misses it — excluded explicitly (batch 1.36), else typedoc would
    // document it alongside its generated d.ts.
    // Separately: the 22 union-member reorder diffs observed in batch 1.x
    // (Button/InputText/Password/Textarea/TreeTable props) are environmental
    // reflection-order noise, NOT caused by these types modules — a pristine
    // worktree at the same commit does not reproduce them (batch 1.3
    // investigation). The parity harness (scripts/diff-apidoc.mjs --semantic)
    // normalizes union order at `.type` paths so the gate stays robust.
    exclude: ['**/[A-Z]*[!d].ts', '**/passthrough/index.ts'],
    ...typeDocOptions,
  })

  // convert() is async + error-gated: it returns undefined on any TS diagnostic
  const project = await app.convert()

  if (project) {
    const doc = {}

    const parseText = (text) => {
      return text.replace(/&#123;/g, '{').replace(/&#125;/g, '}')
    }

    const formatSlotType = (typeNode, escapeHtml = false) => {
      if (!typeNode)
        return ''
      const text = typeNode.toString()
      return escapeHtml
        ? text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        : text
    }

    project.children.forEach((module) => {
      const { name, comment } = module

      const description = comment && comment.summary.map(s => s.text || '').join(' ')

      doc[name] = {
        description,
      }

      const module_component_group = module.groups?.find(g => g.title === 'Component')
      const methods = {
        description: staticMessages.methods,
        values: [],
      }

      module_component_group
      && module_component_group.children.forEach((component) => {
        const description
          = component.comment
            && component.comment.summary
              .map((s) => {
                const text = s.text || ''
                const splittedText = text.split('_')

                return splittedText[1] ? splittedText[1] : text
              })
              .join(' ')

        !doc[name].components && (doc[name].components = {})

        const component_method_group = component.groups && component.groups.find(g => g.title === 'Methods')

        component_method_group
        && component_method_group.children.forEach((method) => {
          const signature = method.getAllSignatures()[0]

          methods.values.push({
            name: signature.name,
            parameters: signature.parameters.map((param) => {
              return {
                name: param.name,
                type: param.type.toString(),
                description: param.comment && param.comment.summary.map(s => s.text || '').join(' '),
              }
            }),
            returnType: signature.type.toString(),
            description: signature.comment && signature.comment.summary.map(s => s.text || '').join(' '),
          })
        })

        const component_props_id = component.extendedTypes && component.extendedTypes[0].typeArguments && component.extendedTypes[0].typeArguments[0] && component.extendedTypes[0].typeArguments[0]._target
        const module_properties_group = module.groups?.find(g => g.title === 'Properties')
        const component_props = module_properties_group && module_properties_group.children.find(c => (component_props_id
          ? c.id === component_props_id
          : true))

        const props = {
          description: '',
          values: [],
        }
        // const emit = {
        //     description: staticMessages['emit'],
        //     values: []
        // };

        if (component_props) {
          props.description = component_props.comment
            ? component_props.comment.summary.map(s => parseText(s.text || '')).join(' ')
            : ''

          const component_props_group = component_props.groups && component_props.groups.find(g => g.title === 'Properties')

          component_props_group
          && component_props_group.children.forEach((prop) => {
            if (!prop.inheritedFrom || (prop.inheritedFrom && !prop.inheritedFrom.toString().startsWith('Omit.data-pr-'))) {
              props.values.push({
                name: prop.name,
                optional: prop.flags.isOptional,
                readonly: prop.flags.isReadonly,
                type: prop.type.toString(),
                default: prop.comment && prop.comment.getTag('@defaultValue')
                  ? parseText(prop.comment.getTag('@defaultValue').content[0]?.text || '')
                  : '', // TODO: Check
                description: prop.comment && prop.comment.summary.map(s => parseText(s.text || '')).join(' '),
                deprecated: prop.comment && prop.comment.getTag('@deprecated')
                  ? parseText(prop.comment.getTag('@deprecated').content[0]?.text)
                  : undefined,
              })
            }
          })

          const component_props_methods_group = component_props.groups && component_props.groups.find(g => g.title === 'Methods')

          component_props_methods_group
          && component_props_methods_group.children.forEach((method) => {
            const signature = method.getAllSignatures()[0]

            methods.values.push({
              name: signature.name,
              parameters: signature.parameters.map((param) => {
                return {
                  name: param.name,
                  optional: param.flags.isOptional,
                  type: param.type.toString(),
                  description: param.comment && param.comment.summary.map(s => parseText(s.text || '')).join(' '),
                }
              }),
              returnType: signature.type.toString(),
              description: signature.comment.summary.map(s => parseText(s.text || '')).join(' '),
            })
          })
        }

        doc[name].components[component.name] = {
          description,
          methods,
        }
      })

      const module_model_group = module.groups?.find(g => g.title === 'Model')

      module_model_group
      && module_model_group.children.forEach((model) => {
        const event_props_description = model.comment && model.comment.summary.map(s => s.text || '').join(' ')

        !doc[name].model && (doc[name].model = {})

        const props = {
          description: '',
          values: [],
        }

        const methods = {
          description: '',
          values: [],
        }
        const model_props_group = model.groups.find(g => g.title === 'Properties')

        model_props_group
        && model_props_group.children.forEach((prop) => {
          props.values.push({
            name: prop.name,
            optional: prop.flags.isOptional,
            readonly: prop.flags.isReadonly,
            type: prop.type.toString(),
            default: prop.comment && prop.comment.getTag('@defaultValue')
              ? prop.comment.getTag('@defaultValue').content[0]?.text || ''
              : '', // TODO: Check
            description: prop.comment && prop.comment.summary.map(s => s.text || '').join(' '),
          })
        })

        const model_methods_group = model.groups.find(g => g.title === 'Methods')

        model_methods_group
        && model_methods_group.children.forEach((method) => {
          const signature = method.getAllSignatures()[0]
          const isSlot = model.name.includes('Slots')

          methods.values.push({
            name: signature.name,
            parameters: signature.parameters.map((param) => {
              let type = param.type.toString()

              if (param.type.declaration && isSlot) {
                type = ''

                if (param.type.declaration.children) {
                  param.type.declaration.children.forEach((child) => {
                    if (child.signatures) {
                      const childSinature = child.signatures[0]
                      const parameters = childSinature.parameters.reduce((acc, { name, type }, index) => (index === 0
                        ? `${name}: ${formatSlotType(type)}`
                        : `${acc}, ${name}: ${formatSlotType(type)}`), '')

                      type += ` \t ${childSinature.name}(${parameters}): ${formatSlotType(childSinature.type)}, // ${childSinature.comment?.summary[0]?.text}\n `
                    }
                    else {
                      const childType = formatSlotType(child.type)

                      type += ` \t ${child.name}: ${childType}, // ${child.comment?.summary[0]?.text}\n `
                    }
                  })
                }

                type = `{\n ${type} }`
              }

              return {
                name: param.name,
                optional: param.flags.isOptional,
                type,
                description: param.comment && param.comment.summary.map(s => parseText(s.text || '')).join(' '),
              }
            }),
            returnType: signature.type.toString(),
            description: signature.comment && signature.comment.summary.map(s => parseText(s.text || '')).join(' '),
            deprecated: signature.comment && signature.comment.getTag('@deprecated')
              ? parseText(signature.comment.getTag('@deprecated').content[0]?.text)
              : undefined,
          })
        })

        doc[name].model[model.name] = {
          description: event_props_description,
          props,
          methods,
        }
      })

      const module_functions_group = module.groups?.find(g => g.title === 'Functions')

      module_functions_group
      && module_functions_group.children.forEach((method) => {
        !doc[name].functions
        && (doc[name].functions = {
          description: staticMessages.functions,
          values: {},
        })

        const signatures = method.getAllSignatures()

        if (signatures && signatures.length > 0) {
          const signature = signatures[0]

          doc[name].functions.values[method.name] = {
            name: signature.name,
            parameters: signature.parameters.map((param) => {
              return {
                name: param.name,
                type: param.type.toString(),
                description: param.comment && param.comment.summary.map(s => s.text || '').join(' '),
              }
            }),
            returnType: signature.type.toString(),
            description: signature.comment && signature.comment.summary.map(s => s.text || '').join(' '),
          }
        }
      })

      const module_events_group = module.groups?.find(g => g.title === 'Events')

      module_events_group
      && module_events_group.children.forEach((event) => {
        const event_props_description = event.comment && event.comment.summary.map(s => s.text || '').join(' ')
        const component_prop = event.comment && event.comment.getTag('@see')
          ? event.comment.getTag('@see').content[0]?.text || ''
          : '' // TODO: Check
        const event_extendedBy = event.extendedBy && event.extendedBy.toString()

        !doc[name].events
        && (doc[name].events = {
          description: staticMessages.events,
          values: {},
        })

        const props = []
        const event_props_group = event.groups.find(g => g.title === 'Properties')

        event_props_group
        && event_props_group.children.forEach((prop) => {
          props.push({
            name: prop.name,
            optional: prop.flags.isOptional,
            readonly: prop.flags.isReadonly,
            type: prop.type.toString(),
            // default: prop.comment && prop.comment.getTag('@defaultValue') ? prop.comment.getTag('@defaultValue').content[0].text : '', // TODO: Check
            description: prop.comment && prop.comment.summary.map(s => s.text || '').join(' '),
          })
        })

        doc[name].events.values[event.name] = {
          description: event_props_description,
          relatedProp: component_prop,
          props,
          extendedBy: event_extendedBy,
        }
      })

      const module_interfaces_group = module.groups?.find(g => g.title === 'Interfaces')

      module_interfaces_group
      && module_interfaces_group.children.forEach((event) => {
        const event_props_description = event.comment && event.comment.summary.map(s => s.text || '').join(' ')
        let component_prop = ''

        if (event.comment && event.comment.getTag('@see')) {
          const tag = event.comment.getTag('@see')
          const content = tag.content[0]

          if (content.text.includes('[\'')) {
            // typedoc 0.28: a malformed @see ref (e.g. ListboxEmitsOptions.['item-dblclick'])
            // no longer resolves a target; 0.23 fell back to the module name there
            component_prop = `${content.target?.name ?? ''}${content.text}`
          }
          else if (content.target) {
            // typedoc 0.28: content.text is the raw reference string and the resolved
            // member hangs off content.target (0.23 carried the member name in text)
            component_prop = `${content.target.parent?.name}.${content.target.name}`
          }
          else {
            // unresolved @see ref — 0.23 emitted `undefined.<raw text>` for these too
            component_prop = `undefined.${content.text}`
          }
        }

        const event_extendedBy = event.extendedBy && event.extendedBy.toString()
        const event_extendedTypes = event.extendedTypes && event.extendedTypes.toString()

        !doc[name].interfaces
        && (doc[name].interfaces = {
          description: staticMessages.interfaces,
          eventDescription: staticMessages.events,
          methodDescription: staticMessages.methods,
          typeDescription: staticMessages.types,

          values: {},
        })

        const props = []
        const methods = []

        // typedoc 0.28 stopped routing function-type members into a 'Methods' group.
        // Restore the 0.23 behavior for the interfaces the docs UI reads `.methods`
        // from (*Slots, *EmitsOptions, *Methods). Other interfaces keep everything in
        // props — matching the 0.23 baseline, which left inherited `Function`-typed
        // DOM handlers (e.g. PasswordProps.onCancel) in props.
        // A function member is either a direct function type (call signature on its
        // type declaration) or an intersection containing one (e.g. the AutoComplete
        // `loader` slot). Extract the first callable signature for the method entry.
        const getMemberSignature = (member) => {
          const direct = member.type?.declaration?.signatures?.[0]
          if (direct)
            return direct
          if (member.type?.type === 'intersection')
            return (member.type.types ?? []).map(sub => sub?.declaration?.signatures?.[0]).find(Boolean)
          return undefined
        }
        const isFunctionMember = member => getMemberSignature(member) !== undefined
        const routeFunctionsToMethods = /(?:Slots|EmitsOptions|Methods)$/.test(event.name)

        if (event.groups) {
          const event_props_group = event.groups.find(g => g.title === 'Properties')

          const propsChildren = (event_props_group?.children ?? [])
            .filter(prop => !(routeFunctionsToMethods && isFunctionMember(prop)))

          propsChildren.forEach((prop) => {
            props.push({
              name: prop.name,
              optional: prop.flags.isOptional,
              readonly: prop.flags.isReadonly,
              type: prop.type.toString(),
              // typedoc 0.28 wraps @defaultValue in a ```ts code fence — strip it to
              // preserve the plain-value format of the committed baseline.
              default: prop.comment && prop.comment.getTag('@defaultValue')
                ? (prop.comment.getTag('@defaultValue').content[0]?.text || '').replace(/^```\w*\n/, '').replace(/\n```$/, '')
                : '', // TODO: Check
              description:
                                        prop.comment
                                        && prop.comment.summary
                                          .map((s) => {
                                            if (s.text.includes('[here]')) {
                                              return `${s.text.slice(0, s.text.indexOf('[here]'))} <a target="_blank" href="${s.text.slice(s.text.indexOf('(') + 1, s.text.indexOf(')'))}">here</a> ${s.text.slice(s.text.indexOf(')') + 1)}`
                                            }

                                            return s.text || ''
                                          })
                                          .join(' '),
              deprecated: prop.comment && prop.comment.getTag('@deprecated')
                ? parseText(prop.comment.getTag('@deprecated').content[0]?.text)
                : undefined,
            })
          })

          const event_methods_group = event.groups.find(g => g.title === 'Methods')

          // 0.28 keeps function-type members in 'Properties' with the call signature
          // on their type declaration — rebuild the 0.23-style method list from both.
          const methodMembers = [
            ...(event_methods_group?.children ?? []).map(member => ({ member, signature: member.getAllSignatures()[0] })),
            ...(routeFunctionsToMethods
              ? (event_props_group?.children ?? [])
                  .filter(isFunctionMember)
                  .map(member => ({
                    member,
                    signature: getMemberSignature(member),
                  }))
              : []),
          ]

          methodMembers.forEach(({ member, signature }) => {
            const isSlot = event.name.includes('Slots')

            methods.push({
              name: member.name,
              parameters: signature.parameters.map((param) => {
                let type = param.type.toString()

                if (param.type.declaration && isSlot) {
                  type = ''

                  if (param.type.declaration.children) {
                    param.type.declaration.children.forEach((child) => {
                      if (child.signatures) {
                        const childSinature = child.signatures[0]
                        const parameters = childSinature.parameters.reduce((acc, { name, type }, index) => (index === 0
                          ? `${name}: ${formatSlotType(type, true)}`
                          : `${acc}, ${name}: ${formatSlotType(type, true)}`), '')

                        type += ` \t <span class="font-medium">${childSinature.name}(${parameters})</span>: ${formatSlotType(childSinature.type, true)}, // ${childSinature.comment?.summary[0]?.text}\n `
                      }
                      else {
                        if (child.type?.declaration?.signatures) {
                          let functionParameters = ''

                          child.type?.declaration?.signatures[0]?.parameters.forEach((param, index) => {
                            if (index !== 0)
                              functionParameters += `, `
                            functionParameters += `<span class="doc-option-parameter-name">${param.name}</span>: ${formatSlotType(param.type, true)}`
                          })

                          if (child.comment?.getTag('@deprecated')?.content[0]?.text) {
                            type += `\t <span class="ml-3 doc-option-parameter-name line-through">${child.name}</span>: <span class="doc-option-parameter-type line-through">(${functionParameters}) &rArr; ${formatSlotType(child.type?.declaration?.signatures[0]?.type, true)}</span>, <span class="doc-option-parameter-type line-through">// ${child.comment?.summary[0]?.text}</span>\n`
                          }
                          else {
                            type += `\t <span class="ml-3 doc-option-parameter-name">${child.name}</span>: <span class="doc-option-parameter-type">(${functionParameters}) &rArr; ${formatSlotType(child.type?.declaration?.signatures[0]?.type, true)}</span>, <span class="doc-option-parameter-type">// ${child.comment?.summary[0]?.text}</span>\n`
                          }
                        }
                        else {
                          const childType = formatSlotType(child.type, true)

                          type += ` \t <span class="ml-3 doc-option-parameter-name">${child.name}</span>: <span class="doc-option-parameter-type">${childType}</span>, <span class="doc-option-parameter-type">// ${child.comment?.summary[0]?.text}</span>\n `
                        }
                      }
                    })
                  }

                  type = `{\n ${type}}`
                }

                return {
                  name: param.name,
                  optional: param.flags.isOptional,
                  type,
                  description: param.comment && param.comment.summary.map(s => parseText(s.text || '')).join(' '),
                }
              }),
              returnType: signature.type.toString(),
              description: member.comment && member.comment.summary.map(s => parseText(s.text || '')).join(' '),
              deprecated: member.comment && member.comment.getTag('@deprecated')
                ? parseText(member.comment.getTag('@deprecated').content[0]?.text)
                : undefined,
            })
          })
        }

        const signature = event.getAllSignatures()

        if (signature && signature.length > 0) {
          const parameter = signature[0].parameters[0]

          props.push({
            name: `[${parameter.name}: ${parameter.type.toString()}]`,
            optional: parameter.flags.isOptional,
            readonly: parameter.flags.isReadonly,
            type: signature[0].type.toString(),
            // default: prop.comment && prop.comment.getTag('@defaultValue') ? prop.comment.getTag('@defaultValue').content[0].text : '', // TODO: Check
            description: signature[0].comment && signature[0].comment.summary.map(s => s.text || '').join(' '),
          })
        }

        doc[name].interfaces.values[event.name] = {
          description: event_props_description,
          relatedProp: component_prop,
          props,
          methods,
          extendedBy: event_extendedBy,
          extendedTypes: event_extendedTypes,
        }

        !doc[name].tokens
        && (doc[name].tokens = {
          description: staticMessages.tokens,
          values: {},
        })

        const tokens = []

        const setTokens = (_declaration, _name) => {
          if (_declaration?.groups) {
            const event_props_group = _declaration.groups.find(g => g.title === 'Properties')

            event_props_group
            && event_props_group.children.forEach((prop) => {
              if (prop.type?.declaration) {
                setTokens(prop.type?.declaration, prop.name)
              }
              else if (prop.comment?.getTag('@designToken')) {
                tokens.push({
                  name: _name
                    ? `${_name}.${prop.name}`
                    : prop.name,
                  token: prop.comment.getTag('@designToken').content[0]?.text || '',
                  optional: prop.flags.isOptional,
                  readonly: prop.flags.isReadonly,
                  type: prop.type.toString(),
                  default: prop.comment && prop.comment.getTag('@defaultValue')
                    ? prop.comment.getTag('@defaultValue').content[0]?.text || ''
                    : '', // TODO: Check
                  description:
                                                prop.comment
                                                && prop.comment.summary
                                                  .map((s) => {
                                                    if (s.text.includes('[here]')) {
                                                      return `${s.text.slice(0, s.text.indexOf('[here]'))} <a target="_blank" href="${s.text.slice(s.text.indexOf('(') + 1, s.text.indexOf(')'))}">here</a> ${s.text.slice(
                                                        s.text.indexOf(')') + 1,
                                                      )}`
                                                    }

                                                    return s.text || ''
                                                  })
                                                  .join(' '),
                  deprecated: prop.comment && prop.comment.getTag('@deprecated')
                    ? parseText(prop.comment.getTag('@deprecated').content[0]?.text)
                    : undefined,
                })
              }
            })
          }
        }

        setTokens(event)

        doc[name].tokens.values[event.name] = {
          description: event_props_description,
          props: tokens,
        }
      })

      const module_enumerations_group = module.groups?.find(g => g.title === 'Enumerations')

      module_enumerations_group
      && module_enumerations_group.children.forEach((event) => {
        const event_props_description = event.comment && event.comment.summary.map(s => s.text || '').join(' ')

        !doc[name].enumerations
        && (doc[name].enumerations = {
          description: staticMessages.enumerations,

          values: {},
        })

        const members = []

        if (event.groups) {
          const event_members_group = event.groups.find(g => g.title === 'Enumeration Members')

          event_members_group
          && event_members_group.children.forEach((prop) => {
            members.push({
              name: prop.name,
              optional: prop.flags.isOptional,
              readonly: prop.flags.isReadonly,
              value: prop.type.toString(),
              description:
                                        prop.comment
                                        && prop.comment.summary
                                          .map((s) => {
                                            if (s.text.includes('[here]')) {
                                              return `${s.text.slice(0, s.text.indexOf('[here]'))} <a target="_blank" href="${s.text.slice(s.text.indexOf('(') + 1, s.text.indexOf(')'))}">here</a> ${s.text.slice(s.text.indexOf(')') + 1)}`
                                            }

                                            return s.text || ''
                                          })
                                          .join(' '),
              deprecated: prop.comment && prop.comment.getTag('@deprecated')
                ? parseText(prop.comment.getTag('@deprecated').content[0]?.text)
                : undefined,
            })
          })
        }

        doc[name].enumerations.values[event.name] = {
          description: event_props_description,
          members,
        }
      })

      const module_types_group = module.groups?.find(g => g.title === 'Type Aliases')

      module_types_group
      && module_types_group.children.forEach((event) => {
        const event_props_description = event.comment && event.comment.summary.map(s => s.text || '').join(' ')

        !doc[name].types
        && (doc[name].types = {
          description: staticMessages.types,
          values: {},
        })

        let values = event.type.toString()

        if (values.includes('Function') && event.type.types) {
          values = ''

          for (const [i, type] of event.type.types.entries()) {
            if (type.declaration && type.declaration.signatures) {
              const signature = type.declaration.signatures[0]
              const parameters = signature.parameters.reduce((acc, { name, type }, index) => (index === 0
                ? `${name}: ${formatSlotType(type)}`
                : `${acc}, ${name}: ${formatSlotType(type)}`), '')

              values += i === 0
                ? `(${parameters}) => ${formatSlotType(signature.type)}`
                : ` | (${parameters}) => ${formatSlotType(signature.type)}`
            }
            else {
              const typeName = formatSlotType(type)

              values += i === 0
                ? `${typeName}`
                : ` | ${typeName}`
            }
          }
        }

        const declaration = event.type.declaration

        if (declaration) {
          const groups = declaration.groups && declaration.groups.find(g => g.title === 'Properties')

          const map = {}

          groups
          && groups.children.forEach((prop) => {
            const description = prop.comment && prop.comment.summary.map(s => s.text || '').join(' ')

            map[`${prop.name}${prop.flags.isOptional ? '?' : ''}`] = `${prop.type.toString()}, ${description
              ? `// ${description}`
              : ''}`
          })

          values = JSON.stringify(map, null, 4)
        }

        doc[name].types.values[event.name] = {
          values,
          description: event_props_description,
        }
      })

      const module_namespaces_group = module.groups?.find(g => g.title === 'Namespaces')

      module_namespaces_group
      && module_namespaces_group.children.forEach((pevent) => {
        const module_interfaces_group = pevent?.groups?.find(g => g.title === 'Interfaces')

        module_interfaces_group
        && module_interfaces_group.children.forEach((event) => {
          const event_props_description = event.comment && event.comment.summary.map(s => s.text || '').join(' ')
          // let component_prop = '';
          // if (event.comment && event.comment.getTag('@see')) {
          // const tag = event.comment.getTag('@see');
          // const content = tag.content[0];
          // if (content.text.includes("['")) {
          //     component_prop = `${content.target.name}${content.text}`;
          // } else {
          //     component_prop = `${content.text === content.target?.name ? content.target.parent.name : content.target?.name}.${content.text}`;
          // }
          // }

          !doc[name].tokens
          && (doc[name].tokens = {
            description: staticMessages.tokens,
            values: {},
          })

          const props = []

          const setProps = (_declaration, _name) => {
            if (_declaration?.groups) {
              const event_props_group = _declaration.groups.find(g => g.title === 'Properties')

              event_props_group
              && event_props_group.children.forEach((prop) => {
                if (prop.type?.declaration) {
                  setProps(prop.type?.declaration, prop.name)
                }
                else if (prop.comment?.getTag('@designToken')) {
                  props.push({
                    name: _name
                      ? `${_name}.${prop.name}`
                      : prop.name,
                    token: prop.comment.getTag('@designToken').content[0]?.text || '',
                    optional: prop.flags.isOptional,
                    readonly: prop.flags.isReadonly,
                    type: prop.type.toString(),
                    default: prop.comment && prop.comment.getTag('@defaultValue')
                      ? prop.comment.getTag('@defaultValue').content[0]?.text || ''
                      : '', // TODO: Check
                    description:
                                                        prop.comment
                                                        && prop.comment.summary
                                                          .map((s) => {
                                                            if (s.text.includes('[here]')) {
                                                              return `${s.text.slice(0, s.text.indexOf('[here]'))} <a target="_blank" href="${s.text.slice(s.text.indexOf('(') + 1, s.text.indexOf(')'))}">here</a> ${s.text.slice(
                                                                s.text.indexOf(')') + 1,
                                                              )}`
                                                            }

                                                            return s.text || ''
                                                          })
                                                          .join(' '),
                    deprecated: prop.comment && prop.comment.getTag('@deprecated')
                      ? parseText(prop.comment.getTag('@deprecated').content[0]?.text)
                      : undefined,
                  })
                }
              })
            }
          }

          setProps(event)

          doc[name].tokens.values[event.name] = {
            description: event_props_description,
            props,
          }
        })
      })

      // app.generateJson(module, `./api-generator/module-typedoc.json`);
    })

    return doc

    // app.generateJson(project, `./api-generator/typedoc.json`);
  }

  throw new Error('typedoc convert() returned undefined — see the diagnostics logged above')
}

const inlineDocs = await getTypeDoc({
  name: 'DiatonicVue',
  entryPoints: ['../../packages/diatonicvue/src', '../../packages/forms/src'],
})

!fs.existsSync(outputPath) && fs.mkdirSync(outputPath)
fs.writeFileSync(path.resolve(outputPath, 'index.json'), `${JSON.stringify({ ...inlineDocs }, null, 2)}\n`)
