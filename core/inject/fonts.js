const original =
document.fonts.check

document.fonts.check = new Proxy(original, {

    apply(target, self, args) {

        return Reflect.apply(target, self, args)
    }
})