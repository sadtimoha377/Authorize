"use strict"

const authFactory = (limit = 3, blockDuration = 10000) => {
    const users = {}

    return {
        register: (username, password) => {
            users[username] = { password, attempts: 0, blockedUntil: null }
            return `User "${username}" registered successfully`
        },
        login: (username, password) => {
            const user = users[username]
            if (!user) return "User not found"

            const isBlocked = user.blockedUntil && Date.now() < user.blockedUntil
            if (isBlocked) {
                const secondsLeft = Math.ceil((user.blockedUntil - Date.now()) / 1000)
                return `Account blocked. Try again in ${secondsLeft}s`
            }

            if (user.password !== password) {
                user.attempts++
                if (user.attempts >= limit) {
                    user.blockedUntil = Date.now() + blockDuration
                    return `Too many failed attempts. Account blocked for ${blockDuration / 1000}s`
                }
                return `Wrong password. Attempts left: ${limit - user.attempts}`
            }

            user.attempts = 0
            user.blockedUntil = null
            return `Welcome, ${username}! Logged in at ${new Date().toLocaleTimeString()}`
        }
    }
}

const authMenu = () => {
    const auth = authFactory(3, 10000)

    const run = () => {
        const choice = prompt(
            `Authorization System\n\n` +
            `1) Register\n` +
            `2) Login\n` +
            `0) Exit`
        )

        if (choice === "1") {
            const username = prompt("Enter username:")
            const password = prompt("Enter password:")
            alert(auth.register(username, password))
        } else if (choice === "2") {
            const username = prompt("Enter username:")
            const password = prompt("Enter password:")
            alert(auth.login(username, password))
        } else if (choice !== "0") {
            alert("Invalid choice")
        }

        choice !== "0" && run()
    }

    run()
}

const eventEmitterFactory = () => {
    const subscribers = {}

    return {
        subscribe: (event, name) => {
            subscribers[event] = subscribers[event] ?? {}
            const id = `${name}_${Date.now()}`
            subscribers[event][id] = name
            return id
        },
        unsubscribe: (event, id) => {
            subscribers[event] && delete subscribers[event][id]
            return `Unsubscribed: ${id}`
        },
        emit: (event, message) => {
            if (!subscribers[event] || !Object.keys(subscribers[event]).length)
                return `No subscribers for "${event}"`

            const names = Object.values(subscribers[event]).join(", ")
            return `Event "${event}" sent to: ${names}\nMessage: "${message}"`
        },
        listSubscribers: (event) => {
            if (!subscribers[event] || !Object.keys(subscribers[event]).length)
                return `No subscribers for "${event}"`
            return `Subscribers for "${event}": ${Object.values(subscribers[event]).join(", ")}`
        }
    }
}

const emitterMenu = () => {
    const emitter = eventEmitterFactory()
    const ids = {}

    const run = () => {
        const choice = prompt(
            `Event Subscription System\n\n` +
            `1) Subscribe to event\n` +
            `2) Unsubscribe from event\n` +
            `3) Emit event\n` +
            `4) List subscribers\n` +
            `0) Exit`
        )

        if (choice === "1") {
            const event = prompt("Event name:")
            const name  = prompt("Your name:")
            const id    = emitter.subscribe(event, name)
            ids[name]   = id
            alert(`Subscribed! Your ID: ${id}`)
        } else if (choice === "2") {
            const event = prompt("Event name:")
            const name  = prompt("Your name:")
            alert(emitter.unsubscribe(event, ids[name]))
        } else if (choice === "3") {
            const event   = prompt("Event name:")
            const message = prompt("Message to send:")
            alert(emitter.emit(event, message))
        } else if (choice === "4") {
            const event = prompt("Event name:")
            alert(emitter.listSubscribers(event))
        } else if (choice !== "0") {
            alert("Invalid choice")
        }

        choice !== "0" && run()
    }

    run()
}

const taskManagerFactory = () => {
    const tasks = {}
    let nextId = 1

    return {
        create: (title) => {
            const id = nextId++
            tasks[id] = { id, title, done: false, createdAt: new Date().toLocaleString() }
            return `Task #${id} "${title}" created`
        },
        remove: (id) => {
            if (!tasks[id]) return `Task #${id} not found`
            delete tasks[id]
            return `Task #${id} removed`
        },
        toggle: (id) => {
            if (!tasks[id]) return `Task #${id} not found`
            tasks[id].done = !tasks[id].done
            return `Task #${id} "${tasks[id].title}" is now ${tasks[id].done ? "done" : "not done"}`
        },
        list: () => {
            const items = Object.values(tasks)
            if (!items.length) return "No tasks yet"
            return items.map(t => `[${t.done ? "x" : " "}] #${t.id} ${t.title}`).join("\n")
        },
        search: (query) => {
            const found = Object.values(tasks).filter(t =>
                t.title.toLowerCase().includes(query.toLowerCase())
            )
            return found.length
                ? found.map(t => `[${t.done ? "x" : " "}] #${t.id} ${t.title}`).join("\n")
                : `No tasks found for "${query}"`
        }
    }
}

const taskMenu = () => {
    const manager = taskManagerFactory()

    const run = () => {
        const choice = prompt(
            `Task Manager\n\n` +
            `1) Create task\n` +
            `2) Remove task\n` +
            `3) Toggle task status\n` +
            `4) List all tasks\n` +
            `5) Search tasks\n` +
            `0) Exit`
        )

        if (choice === "1") {
            const title = prompt("Task title:")
            alert(manager.create(title))
        } else if (choice === "2") {
            alert(manager.list())
            const id = prompt("Enter task ID to remove:")
            alert(manager.remove(Number(id)))
        } else if (choice === "3") {
            alert(manager.list())
            const id = prompt("Enter task ID to toggle:")
            alert(manager.toggle(Number(id)))
        } else if (choice === "4") {
            alert(manager.list())
        } else if (choice === "5") {
            const query = prompt("Search query:")
            alert(manager.search(query))
        } else if (choice !== "0") {
            alert("Invalid choice")
        }

        choice !== "0" && run()
    }

    run()
}

const promoServiceFactory = () => {
    const codes = {}

    return {
        add: (code, discount, usageLimit) => {
            codes[code] = { discount, usageLimit, usedCount: 0 }
            return `Promo code "${code}" added: ${discount}% off, ${usageLimit} uses`
        },
        apply: (code) => {
            const promo = codes[code]
            if (!promo)                              return "Promo code not found"
            if (promo.usedCount >= promo.usageLimit) return `Promo code "${code}" has expired`

            promo.usedCount++
            const left = promo.usageLimit - promo.usedCount
            return `Discount applied: ${promo.discount}% off! Uses left: ${left}`
        },
        status: (code) => {
            const promo = codes[code]
            if (!promo) return "Promo code not found"
            return (
                `Code: ${code}\n` +
                `Discount: ${promo.discount}%\n` +
                `Used: ${promo.usedCount}/${promo.usageLimit}\n` +
                `Status: ${promo.usedCount >= promo.usageLimit ? "expired" : "active"}`
            )
        }
    }
}

const promoMenu = () => {
    const service = promoServiceFactory()

    // Pre-load some codes
    service.add("SAVE10", 10, 3)
    service.add("HALFOFF", 50, 1)
    service.add("WELCOME", 15, 100)

    const run = () => {
        const choice = prompt(
            `Promo Code Service\n\n` +
            `1) Apply promo code\n` +
            `2) Check code status\n` +
            `3) Add new promo code\n` +
            `0) Exit`
        )

        if (choice === "1") {
            const code = prompt("Enter promo code:")
            alert(service.apply(code.trim().toUpperCase()))
        } else if (choice === "2") {
            const code = prompt("Enter promo code:")
            alert(service.status(code.trim().toUpperCase()))
        } else if (choice === "3") {
            const code     = prompt("Code name:")
            const discount = prompt("Discount %:")
            const limit    = prompt("Usage limit:")
            alert(service.add(code.trim().toUpperCase(), Number(discount), Number(limit)))
        } else if (choice !== "0") {
            alert("Invalid choice")
        }

        choice !== "0" && run()
    }

    run()
}

const main = () => {
    const choice = prompt(
        `Select a system to run:\n\n` +
        `1) Authorization system\n` +
        `2) Event subscription system\n` +
        `3) Task manager\n` +
        `4) Promo code service\n` +
        `0) Exit`
    )

    switch (choice) {
        case "1": authMenu();    break
        case "2": emitterMenu(); break
        case "3": taskMenu();    break
        case "4": promoMenu();   break
        case "0": return
        default:  alert("Invalid choice")
    }

    main()
}

main()