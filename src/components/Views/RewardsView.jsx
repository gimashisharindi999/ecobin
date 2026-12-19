import { Award, CheckCircle2, Gift, Sparkles, Ticket } from 'lucide-react';
import { useState } from 'react';
import { redeemReward } from '../../services/api.js';

export default function RewardsView({
  profile,
  rewardsCatalog,
  redeemedRewards,
  onRewardRedeemed,
}) {
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');

  async function handleRedeem(reward) {
    setBusyId(reward.id);
    setMessage('');
    try {
      const res = await redeemReward(reward.id);
      onRewardRedeemed?.(res);
      setMessage(`Voucher unlocked: ${res.voucher.code} (${reward.title})`);
    } catch (err) {
      setMessage(err.message || 'Unable to redeem reward right now.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="page-scroll">
      <div className="page-container">
        <section
          style={{
            borderRadius: 22,
            padding: '22px 20px',
            background: 'linear-gradient(135deg, #167d45, #22a06b)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, opacity: 0.9 }}>
              <Sparkles size={14} /> EcoBin Green Rewards
            </div>
            <h1 style={{ margin: '6px 0 4px', fontSize: 28, fontWeight: 700 }}>
              {profile.ecoPoints} <span style={{ fontSize: 15, fontWeight: 500 }}>Eco Points</span>
            </h1>
            <p style={{ margin: 0, fontSize: 12.5, opacity: 0.9 }}>
              Earn points every time you scan & recycle at Sri Lankan EcoBins.
            </p>
          </div>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Award size={28} />
          </div>
        </section>

        {message && (
          <div
            className="card"
            style={{
              background: '#e7f6ee',
              borderColor: '#b7e4cc',
              color: '#105e33',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        <section>
          <h2 style={{ margin: '0 0 12px', fontSize: 16.5 }}>Partner Rewards in Sri Lanka</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            {rewardsCatalog.map((reward) => {
              const canAfford = profile.ecoPoints >= reward.pointsCost;
              return (
                <article
                  key={reward.id}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="badge badge-green">{reward.category}</span>
                      <span style={{ fontWeight: 700, fontSize: 13.5, color: '#167d45' }}>
                        {reward.pointsCost} pts
                      </span>
                    </div>
                    <h3 style={{ margin: '10px 0 4px', fontSize: 15 }}>{reward.title}</h3>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#72857a' }}>
                      {reward.partner}
                    </div>
                    <p style={{ margin: '8px 0 0', fontSize: 12.5, color: '#4b5e53', lineHeight: 1.45 }}>
                      {reward.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!canAfford || busyId === reward.id}
                    onClick={() => handleRedeem(reward)}
                  >
                    <Gift size={16} />
                    {busyId === reward.id
                      ? 'Redeeming…'
                      : canAfford
                        ? 'Redeem Reward'
                        : `Need ${reward.pointsCost - profile.ecoPoints} more pts`}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {redeemedRewards.length > 0 && (
          <section className="card">
            <h3 style={{ margin: '0 0 10px', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ticket size={17} color="#167d45" /> Your Active Vouchers
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {redeemedRewards.map((v) => (
                <div
                  key={v.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: '#f4f7f5',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{v.title}</div>
                    <div style={{ fontSize: 11.5, color: '#72857a' }}>{v.partner}</div>
                  </div>
                  <code
                    style={{
                      background: '#e7f6ee',
                      color: '#105e33',
                      padding: '5px 10px',
                      borderRadius: 8,
                      fontWeight: 700,
                      fontSize: 12.5,
                    }}
                  >
                    {v.code}
                  </code>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
