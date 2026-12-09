// Inventory module and Vue setup members. Function-local variables are not attributes.
const fs = require('node:fs');
const path = require('node:path');
const project = path.resolve(__dirname, '../..');
const acorn = require(require.resolve('acorn', { paths: [path.join(project, 'frontend')] }));
const { parse: parseVue } = require(require.resolve('@vue/compiler-sfc', { paths: [path.join(project, 'frontend')] }));

function inventory(file) {
  const source = fs.readFileSync(path.join(project, file), 'utf8');
  const content = file.endsWith('.vue') ? parseVue(source).descriptor : null;
  const scripts = content ? [content.script, content.scriptSetup].filter(Boolean).map(block => block.content) : [source];
  const attributes = new Map();
  const operations = new Map();
  for (const script of scripts) {
    const ast = acorn.parse(script, { ecmaVersion: 'latest', sourceType: 'module' });
    const text = node => script.slice(node.start, node.end).replace(/\s+/g, ' ');
    const isFunction = node => node && ['FunctionExpression', 'ArrowFunctionExpression', 'FunctionDeclaration'].includes(node.type);
    const member = node => node?.name ?? node?.value;
    function bindings(node) {
      switch (node.type) {
        case 'Identifier': return [node.name];
        case 'RestElement': return bindings(node.argument);
        case 'AssignmentPattern': return bindings(node.left);
        case 'ArrayPattern': return node.elements.filter(Boolean).flatMap(bindings);
        case 'ObjectPattern': return node.properties.flatMap(prop => bindings(prop.value ?? prop));
        default: return [];
      }
    }
    function type(node) {
      if (!node) return 'unknown';
      if (node.type === 'Literal') return node.value === null ? 'null' : typeof node.value;
      if (node.type === 'ArrayExpression') return 'Array';
      if (node.type === 'ObjectExpression') return 'object';
      if (node.type === 'TemplateLiteral') return 'string';
      if (node.type === 'NewExpression') return text(node.callee);
      if (node.type !== 'CallExpression') return 'unknown';
      switch (text(node.callee)) {
        case 'require': return 'module';
        case 'ref': return `Ref<${type(node.arguments[0])}>`;
        case 'computed': return 'ComputedRef';
        case 'reactive': return 'Reactive object';
        case 'useRoute': return 'RouteLocation';
        case 'useRouter':
        case 'createRouter': return 'Router';
        case 'express.Router': return 'ExpressRouter';
        case 'express': return 'ExpressApplication';
        default: return 'unknown';
      }
    }
    function attribute(name, node, exported) {
      attributes.set(name, { type: type(node), exported });
    }
    function operation(name, node, exported) {
      const args = node.params.map(param => {
        if (param.type === 'AssignmentPattern') return `${text(param.left)}?`;
        if (param.type === 'ObjectPattern') return '{ ' + param.properties.map(prop => text(prop.key ?? prop.argument)).join(', ') + ' }';
        return text(param);
      });
      operations.set(name, { signature: `${name}(${args.join(', ')})`, exported, async: Boolean(node.async) });
    }
    function exportsObject(object) {
      for (const prop of object.properties) {
        if (prop.type !== 'Property') continue;
        const name = member(prop.key);
        if (isFunction(prop.value)) operation(name, prop.value, true);
        else if (operations.has(prop.value.name)) operations.get(prop.value.name).exported = true;
        else attribute(name, prop.value, true);
      }
    }
    function vueMacro(call) {
      const args = call.arguments?.[0];
      if (!args) return;
      const name = text(call.callee);
      const keys = args.type === 'ArrayExpression' ? args.elements.map(member) : (args.properties ?? []).map(prop => member(prop.key));
      for (const key of keys.filter(Boolean)) {
        if (name === 'defineEmits') operations.set(`emit:${key}`, { signature: `emit('${key}')`, exported: true });
        if (name === 'defineProps') attributes.set(key, { type: 'Prop', exported: true });
      }
    }
    for (const top of ast.body) {
      const exported = top.type.startsWith('Export');
      const node = exported ? top.declaration : top;
      if (!node) continue;
      if (node.type === 'ImportDeclaration' && /\.(svg|png|jpe?g)$/.test(node.source.value)) {
        for (const item of node.specifiers) attributes.set(item.local.name, { type: 'AssetURL', exported: false });
      }
      if (node.type === 'VariableDeclaration') {
        for (const decl of node.declarations) {
          for (const id of bindings(decl.id)) {
            if (isFunction(decl.init)) operation(id, decl.init, exported);
            else attribute(id, decl.init, exported);
          }
          if (decl.init?.type === 'CallExpression' && content) vueMacro(decl.init);
        }
      }
      if (node.type === 'FunctionDeclaration') operation(node.id.name, node, exported);
      if (exported && node.type === 'CallExpression') attribute('default', node, true);
      if (node.type !== 'ExpressionStatement') continue;
      const expr = node.expression;
      if (expr.type === 'AssignmentExpression' && text(expr.left) === 'module.exports') {
        if (expr.right.type === 'ObjectExpression') exportsObject(expr.right);
        else if (attributes.has(expr.right.name)) attributes.get(expr.right.name).exported = true;
        else attribute('module.exports', expr.right, true);
      }
      if (expr.type !== 'CallExpression') continue;
      if (content) vueMacro(expr);
      const callee = text(expr.callee);
      if (['onMounted', 'watch', 'onBeforeUnmount', 'onUnmounted', 'watchEffect'].includes(callee)) {
        const first = expr.arguments[0];
        const target = first?.type === 'Identifier' ? first.name : 'callback';
        const signature = `${callee}(${target})`;
        operations.set(signature, { signature, exported: false });
      }
      if (/^(router|app)\.(get|post|put|delete|patch)$/.test(callee)) {
        const verb = callee.split('.')[1].toUpperCase();
        const [routes, handler] = expr.arguments;
        const names = routes.type === 'ArrayExpression' ? routes.elements.map(member) : [member(routes)];
        for (const route of names) {
          const key = `${verb} ${route}`;
          const signature = handler?.type === 'Identifier' ? `${key} → ${handler.name}()` : key;
          operations.set(key, { signature, exported: true });
        }
      }
    }
  }
  return {
    attributes: [...attributes].map(([name, item]) => `${item.exported ? '+' : '−'} ${name}: ${item.type}`),
    operations: [...operations.values()].map(item => `${item.exported ? '+' : '−'} ${item.signature}${item.async ? ' {async}' : ''}`),
  };
}

process.stdout.write(JSON.stringify(Object.fromEntries(process.argv.slice(2).map(file => [file, inventory(file)]))));
