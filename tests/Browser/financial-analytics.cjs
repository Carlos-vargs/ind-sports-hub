// Synthetic aggregate props shared by dashboard and budget browser checks.
module.exports = function analytics(requests = false, empty = false) {
    const statuses = requests ? ['pending', 'approved', 'rejected'] : ['pending', 'accepted', 'cancelled'];
    const sets = {};
    for (const mode of ['real', 'simulated']) {
        sets[mode] = {};
        for (const currency of ['NIO', 'USD']) {
            const amount = empty ? '0.00' : mode === 'simulated' ? '222.22' : currency === 'USD' ? '99.99' : '123456.78';
            sets[mode][currency] = {
                monthly: Array.from({ length: 12 }, (_, i) => ({ month: `2026-${String(i + 1).padStart(2, '0')}`, ...Object.fromEntries(statuses.map((status) => [status, i === 5 && status === 'pending' ? amount : '0.00'])) })),
                states: statuses.map((status) => ({ status, count: empty || status !== 'pending' ? 0 : 3, amount: status === 'pending' ? amount : '0.00' })),
                federations: empty ? [] : [{ id: 1, label: 'FFA', name: 'Federación ficticia de atletismo con nombre extenso', amount }],
            };
        }
    }
    return { from: '2026-01-01', to: '2026-12-31', statuses, sets };
};
