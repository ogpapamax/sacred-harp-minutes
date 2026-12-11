import esprima
html = open('singing-minutes.html').read()
js = html[html.index('<script>')+8:html.index('</script>')]
try:
    esprima.parseScript(js)
    print('JS SYNTAX VALID')
except Exception as e:
    print('SYNTAX ERROR:', e)
