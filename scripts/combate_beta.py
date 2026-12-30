"""Regressão de combate para os dois times de BETA/registro_de_testes.md.

Execute sem -O para preservar as verificações. Os efeitos abaixo são específicos
das dez fichas do ensaio. Ao alterá-las, revise também a política de simulação.
"""
import json, random
from pathlib import Path
catalog = json.loads((Path(__file__).resolve().parents[1] / 'CARTAS/cartas.json').read_text(encoding='utf8'))
C = {int(c['card_number']): c for c in catalog['cards'] if c['edition_number'] == '01'}
A = [25, 26, 52, 33, 20]
B = [32, 39, 53, 35, 21]

def name(i):
    return C[i]['collector_number'] + ' ' + C[i]['name']

def simulate(A, B, seed=None, exhaustive=False):
    games = []
    summary = []
    rng = random.Random(seed)
    from itertools import permutations, product
    orders = product(permutations(A), permutations(B)) if exhaustive else [None] * (25 if seed is None else 50)
    for order, pair in enumerate(orders):
        if seed is not None:
            rng.shuffle(A)
            rng.shuffle(B)
        for start in range(2):
            i, j = divmod(order, 5)
            teams = list(map(list, pair)) if pair else [A[i:] + A[:i], B[j:] + B[:j]]
            hp = {i: C[i]['stats']['life'] for i in C}
            F = [0, 0]
            peak = [0, 0]
            points = [0, 0]
            events = []
            label = ('Série ' + str(order + 1) + ' • ' if seed else '') + 'A' + str(i + 1) + ' × B' + str(j + 1) + ' • abre ' + 'AB'[start]

            def log(msg):
                if exhaustive:
                    return
                events.append([turn, msg, [[[i, hp[i]] for i in t] for t in teams], F[:], points[:]])
            turn = 0
            log('Preparação • ' + label)
            idle = 0
            for turn in range(1, 401):
                p = (turn - 1 + start) % 2
                q = 1 - p
                x = teams[p][0]
                y = teams[q][0]
                a = C[x]
                b = a['abilities'][0]
                d = a['stats']['attack']
                selfhit = 0
                if F[p] < 7:
                    F[p] += 1
                    log('AB'[p] + ' • +1 Fagulha')
                else:
                    log('AB'[p] + ' • reserva cheia (7)')
                peak[p] = max(peak[p], F[p])
                legal = {20: hp[x] > 1, 53: hp[x] > 1, 26: hp[x] > 1, 21: hp[y] < C[y]['stats']['life'], 39: hp[y] <= 3, 52: any((C[j]['element'] == 'Fogo' for j in teams[p][1:4]))}.get(x, False)
                power = b["kind"] == "ativada" and legal and F[p] >= b['cost'] and (hp[y] > d)
                if power:
                    d = {20: 4, 53: 4, 26: 3, 21: 3, 39: 3, 52: 3}[x]
                    selfhit = int(x in (20, 53, 26))
                    F[p] -= b['cost']
                log('AB'[p] + ' • ' + name(x) + ' → ' + name(y) + ' • ' + (b['name'] + ' (−%d F) • maximizar dano direto' % b['cost'] if power else a['base_attack']['name'] + ' (0 F) • economizar recurso') + ' • ' + str(d) + ' de dano previsto')
                if turn == 1 and d > 1:
                    d -= 1
                    log('Abertura • primeiro dano reduzido em 1')
                reaction = C[y]['abilities'][0]
                reacts = not power and reaction['kind'] == 'reativa'
                if reacts and y == 33:
                    if hp[y] == C[y]['stats']['life'] and F[q] >= reaction['cost']:
                        F[q] -= reaction['cost']
                        damage = min(4, hp[x])
                        hp[x] -= damage
                        log(name(y) + ' • Estocada (−%d F) • %s perde %d de vida' % (reaction['cost'], name(x), damage))
                        if not hp[x]:
                            teams[p].pop(0)
                            points[q] += 1
                            idle = 0
                            log('Ataque cancelado • derrota de ' + name(x) + ' • ponto para ' + 'AB'[q] + (' • entra ' + name(teams[p][0]) if teams[p] else ''))
                            if points[q] == 5:
                                break
                            continue
                    else:
                        log('Estocada indisponível • vida ou saldo insuficiente')
                if reacts and y in (25, 32, 35):
                    r = C[y]['abilities'][0]
                    if d == 1:
                        log('AB'[q] + ' • passa sem gastar • dano já no mínimo')
                    elif F[q] >= r['cost']:
                        F[q] -= r['cost']
                        old = d
                        d = max(1, d - (3 if y == 35 else 2))
                        log('AB'[q] + ' • ' + r['name'] + ' (−%d F) • evita %d de dano' % (r['cost'], old - d))
                    else:
                        log('AB'[q] + ' • sem Fagulhas suficientes para reagir')
                hp[x] -= selfhit
                hit = min(hp[y], d)
                hp[y] -= hit
                log('Resolução • ' + name(y) + ' perde %d de vida • dano próprio %d' % (hit, selfhit))
                idle = 0 if hit or selfhit else idle + 1
                if hp[y] == 0:
                    teams[q].pop(0)
                    points[p] += 1
                    log('Derrota de ' + name(y) + ' • ponto para ' + 'AB'[p] + (' • entra ' + name(teams[q][0]) if teams[q] else ''))
                assert min(F) >= 0 and min(hp.values()) >= 0
                if max(points) == 5 or idle == 6:
                    break
            assert max(points) == 5, 'Travamento ou limite atingido'
            log('Vitória de ' + 'AB'[points.index(5)] + ' • cinco derrotas adversárias')
            if not exhaustive:
                games.append([label, events])
            summary.append([turn, points.index(5), start, max(peak)])
    print('TOTAL', len(summary), 'abre', sum((w == s for t, w, s, f in summary)), 'A', sum((w == 0 for t, w, s, f in summary)), 'pico', max((f for t, w, s, f in summary)), 'duracao', min((x[0] for x in summary)), max((x[0] for x in summary)))
    return games
if __name__ == '__main__':
    import sys
    if '--todas' in sys.argv:
        simulate(A, B, exhaustive=True)
    else:
        for seed in (None, 2027):
            simulate(A[:], B[:], seed)
