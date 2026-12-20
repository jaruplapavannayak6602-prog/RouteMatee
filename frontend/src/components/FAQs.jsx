import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Route, Search, ChevronDown, MessageCircle,
  Send, ShieldCheck, ArrowLeft, Trash2, Edit3,
  CheckCircle2, X
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const ADMIN_ID = '900cdae8-c10e-46c2-a724-66fd343b8c59'

const defaultFAQs = [
  {
    question: 'What is RouteMatee?',
    answer: 'RouteMatee is a route-sharing platform that helps travellers find people travelling along the same or similar routes so they can share cab journeys and split the fare.'
  },
  {
    question: 'How does RouteMatee work?',
    answer: 'Enter your pickup location, destination, date and time. RouteMatee helps you discover available journeys that match your route.'
  },
  {
    question: 'Is RouteMatee a cab booking service?',
    answer: 'No. RouteMatee does not operate a fleet of cabs. It connects travellers who want to share a journey and coordinate their travel arrangements.'
  },
  {
    question: 'How can I find someone travelling my route?',
    answer: 'Choose Find a Ride, enter your journey details and search. You can explore matching journeys and send a booking request.'
  },
  {
    question: 'Can I publish my own journey?',
    answer: 'Yes. Choose Offer a Ride, enter your journey details and publish it so other travellers can discover and request to join.'
  },
  {
    question: 'Is RouteMatee free?',
    answer: 'RouteMatee is currently free to use. Any future pricing changes will be communicated clearly.'
  },
  {
    question: 'How is the fare divided?',
    answer: 'Travellers can discuss and agree on how to divide the journey expenses before starting their trip.'
  },
  {
    question: 'How can I contact RouteMatee about a problem?',
    answer: 'You can submit your question through the form on this page. Our team will review it and publish a response.'
  }
]

export default function FAQs() {
  const [faqs, setFaqs] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState(null)

  const [question, setQuestion] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [editQuestion, setEditQuestion] = useState('')
  const [editAnswer, setEditAnswer] = useState('')

  async function loadFAQs() {
    setLoading(true)

    const {
      data: { user: currentUser }
    } = await supabase.auth.getUser()

    setUser(currentUser)
    const admin = currentUser?.id === ADMIN_ID
    setIsAdmin(admin)

    let query = supabase
      .from('faq_questions')
      .select('*')
      .order('created_at', { ascending: false })

    if (!admin) {
      query = query.eq('status', 'published')
    }

    const { data, error } = await query

    if (error) {
      console.error('FAQ loading error:', error)
      setMessage('Unable to load FAQs. Please try again.')
    } else {
      setFaqs(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadFAQs()
  }, [])

  async function submitQuestion(e) {
    e.preventDefault()

    if (!user) {
      setMessage('Please log in before submitting a question.')
      return
    }

    if (!question.trim()) {
      setMessage('Please enter your question.')
      return
    }

    setSubmitting(true)
    setMessage('')

    const { error } = await supabase
      .from('faq_questions')
      .insert({
        user_id: user.id,
        question: question.trim(),
        status: 'pending'
      })

    if (error) {
      console.error(error)
      setMessage('Unable to submit your question. Please try again.')
    } else {
      setQuestion('')
      setMessage('Your question has been submitted successfully!')
      if (isAdmin) await loadFAQs()
    }

    setSubmitting(false)
  }

  async function publishAnswer(id) {
    if (!editQuestion.trim() || !editAnswer.trim()) {
      alert('Please enter both a question and an answer.')
      return
    }

    const { error } = await supabase
      .from('faq_questions')
      .update({
        question: editQuestion.trim(),
        answer: editAnswer.trim(),
        status: 'published',
        answered_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) {
      alert(error.message)
      return
    }

    setEditingId(null)
    await loadFAQs()
  }

  async function deleteQuestion(id) {
    if (!window.confirm('Are you sure you want to delete this question?')) {
      return
    }

    const { error } = await supabase
      .from('faq_questions')
      .delete()
      .eq('id', id)

    if (error) {
      alert(error.message)
      return
    }

    await loadFAQs()
  }

 const filteredDefaultFAQs = defaultFAQs.filter(item =>
  item.question.toLowerCase().includes(search.toLowerCase()) ||
  item.answer.toLowerCase().includes(search.toLowerCase())
)

const filteredFAQs = faqs.filter(item =>
  item.question.toLowerCase().includes(search.toLowerCase()) ||
  (item.answer || '').toLowerCase().includes(search.toLowerCase())
)
  return (
    <main className="faq-page">

      {/* HEADER */}
      <header className="about-nav">
        <div className="about-nav-inner">
          <Link to="/" className="about-logo">
            <span className="about-logo-mark">
              <Route size={21} />
            </span>
            <span>Route<span>Matee</span></span>
          </Link>

          <Link to="/" className="about-back">
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="faq-hero">
        <div className="faq-hero-content">
          <div className="about-eyebrow">
            <MessageCircle size={15} /> WE'RE HERE TO HELP
          </div>

          <h1>
            Got questions?
            <br />
            <span>We've got answers.</span>
          </h1>

          <p>
            Everything you need to know about sharing journeys,
            connecting with travellers and using RouteMatee.
          </p>

          <div className="faq-search">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search for answers..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')}>
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* FAQ CONTENT */}
      <section className="faq-content">

        <div className="faq-heading">
          <div className="about-eyebrow">HELP CENTRE</div>
          <h2>Frequently Asked Questions</h2>
          <p>Find answers to the questions travellers ask most.</p>
        </div>

        <div className="faq-list">

         {filteredDefaultFAQs.map((item, index) => (
            <article className="faq-item" key={`default-${index}`}>
              <button
                className="faq-question"
                onClick={() =>
                  setOpenId(openId === `default-${index}`
                    ? null
                    : `default-${index}`)
                }
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={20}
                  className={openId === `default-${index}` ? 'rotated' : ''}
                />
              </button>

              {openId === `default-${index}` && (
                <div className="faq-answer">
                  {item.answer}
                </div>
              )}
            </article>
          ))}

          {filteredFAQs.map(item => (
            <article className="faq-item" key={item.id}>

              {editingId === item.id ? (
                <div className="faq-admin-edit">
                  <input
                    value={editQuestion}
                    onChange={e => setEditQuestion(e.target.value)}
                    placeholder="Question"
                  />

                  <textarea
                    value={editAnswer}
                    onChange={e => setEditAnswer(e.target.value)}
                    placeholder="Write your answer..."
                    rows={4}
                  />

                  <button onClick={() => publishAnswer(item.id)}>
                    Publish Answer
                  </button>

                  <button onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <button
                    className="faq-question"
                    onClick={() =>
                      setOpenId(openId === item.id ? null : item.id)
                    }
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={20}
                      className={openId === item.id ? 'rotated' : ''}
                    />
                  </button>

                  {openId === item.id && (
                    <div className="faq-answer">
                      {item.answer || 'Waiting for an answer from our team.'}
                    </div>
                  )}
                </>
              )}

              {isAdmin && (
                <div className="faq-admin-actions">
                  {item.status === 'pending' && (
                    <span className="faq-pending">Pending</span>
                  )}

                  <button
                    onClick={() => {
                      setEditingId(item.id)
                      setEditQuestion(item.question)
                      setEditAnswer(item.answer || '')
                    }}
                  >
                    <Edit3 size={15} />
                    {item.status === 'pending' ? 'Answer' : 'Edit'}
                  </button>

                  <button onClick={() => deleteQuestion(item.id)}>
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              )}

            </article>
          ))}

         {!loading && filteredDefaultFAQs.length === 0 && filteredFAQs.length === 0 && search && (
            <p className="faq-empty">
              No matching questions found. Try another search.
            </p>
          )}

          {loading && <p>Loading FAQs...</p>}

        </div>
      </section>

      {/* CUSTOMER QUESTION FORM */}
      <section className="faq-ask-section">
        <div className="faq-ask-card">

          <div className="faq-ask-icon">
            <MessageCircle size={27} />
          </div>

          <div className="about-eyebrow">STILL HAVE QUESTIONS?</div>

          <h2>Ask us anything.</h2>

          <p>
            Couldn't find what you were looking for?
            Send us your question and our team will get back to you.
          </p>

          <form onSubmit={submitQuestion}>
            <textarea
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Write your question here..."
              rows={4}
              maxLength={1000}
              required
            />

            <button type="submit" disabled={submitting}>
              <Send size={17} />
              {submitting ? 'Submitting...' : 'Submit Question'}
            </button>
          </form>

          {message && (
            <div className="faq-message">
              {message}
            </div>
          )}

          {!user && (
            <small>Please log in to submit a question.</small>
          )}

          <div className="faq-trust">
            <ShieldCheck size={17} />
            Your questions are reviewed by the RouteMatee team.
          </div>

        </div>
      </section>

      {/* ADMIN PANEL */}
      {isAdmin && (
        <section className="faq-admin-section">
          <h2>Admin Dashboard</h2>
          <p>Manage customer questions and publish answers.</p>

          <div className="faq-admin-stats">
            <div>
              <strong>
                {faqs.filter(item => item.status === 'pending').length}
              </strong>
              <span>Pending questions</span>
            </div>

            <div>
              <strong>
                {faqs.filter(item => item.status === 'published').length}
              </strong>
              <span>Published FAQs</span>
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="about-footer">
        <Link to="/" className="about-logo">
          <span className="about-logo-mark">
            <Route size={21} />
          </span>
          <span>Route<span>Matee</span></span>
        </Link>

        <p>Travel Together. Share the Journey. Split the Fare.</p>

        <Link to="/">Back to Home</Link>
      </footer>

    </main>
  )
}