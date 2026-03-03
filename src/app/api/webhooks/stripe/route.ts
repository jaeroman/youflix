import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import Stripe from 'stripe'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-02-25.clover',
})

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: Request) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, endpointSecret)
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`)
    return NextResponse.json({ error: 'Webhook Error' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    const userId = session.client_reference_id

    if (userId) {
      try {
        const payload = await getPayload({ config: configPromise })

        await payload.update({
          collection: 'users',
          id: userId,
          data: {
            subscriptionStatus: 'active',
            subscriptionType: 'pro',
            stripeCustomerId: session.customer as string,
          },
        })

        console.log(`Successfully upgraded user ${userId} to Pro!`)
      } catch (error) {
        console.error('Error updating Payload user:', error)
        return NextResponse.json({ error: 'Error updating user' }, { status: 500 })
      }
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription
    const userId = subscription.metadata.userId

    if (userId) {
      try {
        const payload = await getPayload({ config: configPromise })

        await payload.update({
          collection: 'users',
          id: userId,
          data: {
            subscriptionStatus: 'canceled',
            subscriptionType: 'free',
          },
        })

        console.log(`Successfully canceled user ${userId}'s subscription!`)
      } catch (error) {
        console.error('Error updating Payload user:', error)
        return NextResponse.json({ error: 'Error updating user' }, { status: 500 })
      }
    }
  }

  return NextResponse.json({ received: true })
}
