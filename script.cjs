const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.astro') || file.endsWith('.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk('./src');
files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    // For PostEditor, remove /blog/ from the UI representation
    if (file.includes('PostEditor.tsx')) {
        content = content.replace(/\/blog\/\{post\.slug\}/g, '/{post.slug}');
    } else if (!file.includes('wp-importer') && !file.includes('PostsManager')) {
        // Replace /blog/${...} with /${...}
        content = content.replace(/\/blog\/\$\{/g, '/${');
    }

    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Updated', file);
    }
});